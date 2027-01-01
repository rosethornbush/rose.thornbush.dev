const cols = 80;
const rows = 23;
const size = cols * rows;
const field = () => new Float32Array(size);

function sample(values: Float32Array, x: number, y: number) {
  x = Math.max(0, Math.min(cols - 1.001, x));
  y = Math.max(0, Math.min(rows - 1.001, y));
  const left = Math.floor(x);
  const top = Math.floor(y);
  const i = top * cols + left;
  const u = x - left;
  const v = y - top;
  return (
    (values[i] * (1 - u) + values[i + 1] * u) * (1 - v) +
    (values[i + cols] * (1 - u) + values[i + cols + 1] * u) * v
  );
}

async function grassLayer(svg: SVGSVGElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 92;
  const ctx = canvas.getContext("2d")!;
  const image = new Image();
  const source = svg.cloneNode(true) as SVGSVGElement;
  source.setAttribute("width", "320");
  source.setAttribute("height", "92");
  image.src =
    "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(source));
  await image.decode();
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, 320, 92);
  const original = new Uint32Array(pixels.data.buffer.slice(0));
  const output = new Uint32Array(pixels.data.buffer);
  svg.after(canvas);
  return { ctx, pixels, original, output };
}

async function init(meadow: HTMLElement) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const flowers = Array.from(meadow.querySelectorAll<SVGGElement>(".flower"), (el) => {
    const { x, y, width, height } = el.getBBox();
    return { el, x: (x + width / 2) / 4, y: (y + height * 0.35 - 304) / 4, height };
  });
  const layers = await Promise.all(
    Array.from(meadow.querySelectorAll<SVGSVGElement>(".forest-bottom__art svg"), grassLayer),
  );
  const vx = field(),
    vy = field(),
    advX = field(),
    advY = field();
  const divergence = field(),
    pressure = field();
  const bend = field(),
    speed = field();
  const offsets = new Int32Array(320 * 92);
  const flexibility = Float32Array.from(
    offsets,
    (_, i) => 0.72 + 0.24 * Math.sin(Math.floor(i / 320) * 0.42 + (i % 320) * 0.19),
  );
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let previous: { x: number; y: number; time: number } | undefined;

  function step() {
    for (let i = 0; i < size; i++) {
      const x = (i % cols) - vx[i],
        y = Math.floor(i / cols) - vy[i];
      advX[i] = sample(vx, x, y) * 0.88;
      advY[i] = sample(vy, x, y) * 0.88;
    }
    pressure.fill(0);
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        divergence[i] = (advX[i + 1] - advX[i - 1] + advY[i + cols] - advY[i - cols]) * 0.5;
      }
    }
    for (let pass = 0; pass < 8; pass++) {
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          const i = y * cols + x;
          pressure[i] =
            (pressure[i - 1] +
              pressure[i + 1] +
              pressure[i - cols] +
              pressure[i + cols] -
              divergence[i]) *
            0.25;
        }
      }
    }
    let energy = 0;
    for (let i = 0; i < size; i++) {
      const edge = i < cols || i >= size - cols || i % cols === 0 || i % cols === cols - 1;
      vx[i] = advX[i] - (edge ? 0 : (pressure[i + 1] - pressure[i - 1]) * 0.5);
      vy[i] = advY[i] - (edge ? 0 : (pressure[i + cols] - pressure[i - cols]) * 0.5);
      speed[i] = speed[i] * 0.73 + (Math.tanh(vx[i] * 1.5) * 6 - bend[i]) * 0.18;
      bend[i] += speed[i];
      energy = Math.max(
        energy,
        Math.abs(vx[i]),
        Math.abs(vy[i]),
        Math.abs(speed[i]),
        Math.abs(bend[i]),
      );
    }
    return energy;
  }

  function draw() {
    for (let y = 0; y < 92; y++) {
      const root = Math.min(1, (91 - y) / 9);
      for (let x = 0; x < 320; x++) {
        const u = x / 4,
          v = y / 4;
        const sway = sample(bend, u, v) * root;
        const dx = Math.round(sway * flexibility[y * 320 + x]);
        const dy = Math.round((sample(vy, u, v) * 1.8 + Math.abs(sway) * 0.21) * root);
        offsets[y * 320 + x] =
          Math.max(0, Math.min(91, y - dy)) * 320 + Math.max(0, Math.min(319, x - dx));
      }
    }
    for (const { ctx, pixels, original, output } of layers) {
      for (let i = 0; i < output.length; i++) output[i] = original[offsets[i]];
      ctx.putImageData(pixels, 0, 0);
    }
    for (const { el, x, y, height } of flowers) {
      const sway = sample(bend, x, y);
      const angle = Math.atan2(sway * 1.35, height + 4);
      const press = Math.min(0.22, Math.abs(sample(vy, x, y)) * 0.12);
      el.style.transform = `rotate(${angle}rad) scaleY(${1 - press})`;
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = undefined;
    meadow.classList.remove("is-brushing");
    for (const { el } of flowers) el.style.removeProperty("transform");
    for (const values of [vx, vy, bend, speed]) values.fill(0);
  }

  function tick(now: number) {
    elapsed += Math.min(64, now - last);
    last = now;
    if (elapsed >= 1000 / 60) {
      while (elapsed >= 1000 / 60) {
        elapsed -= 1000 / 60;
        if (step() < 0.01) return stop();
      }
      draw();
      meadow.classList.add("is-brushing");
    }
    frame = requestAnimationFrame(tick);
  }

  function brush(event: PointerEvent) {
    if (motion.matches || !event.isPrimary) return;
    const rect = meadow.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * cols) / rect.width;
    const y = ((event.clientY - rect.top) * rows) / rect.height;
    const prior = previous;
    previous = { x, y, time: event.timeStamp };
    if (!prior) return;
    const dx = x - prior.x,
      dy = y - prior.y;
    const length = Math.hypot(dx, dy);
    if (!length) return;
    const force = Math.min(1.8, (length * 12) / Math.max(8, event.timeStamp - prior.time));
    const count = Math.ceil(length / 2);
    for (let n = 1; n <= count; n++) {
      const cx = prior.x + (dx * n) / count,
        cy = prior.y + (dy * n) / count;
      for (let row = Math.max(0, Math.floor(cy - 6)); row <= Math.min(rows - 1, cy + 6); row++) {
        for (let col = Math.max(0, Math.floor(cx - 6)); col <= Math.min(cols - 1, cx + 6); col++) {
          const rx = col - cx,
            ry = row - cy;
          const weight = Math.max(0, 1 - (rx * rx + ry * ry) / 36) ** 2 * force * 0.42;
          const i = row * cols + col;
          vx[i] += weight * (dx / length + rx * 0.19);
          vy[i] += weight * (dy / length + ry * 0.19);
        }
      }
    }
    if (!frame) {
      last = performance.now();
      elapsed = 1000 / 60;
      frame = requestAnimationFrame(tick);
    }
  }

  meadow.addEventListener("pointerenter", brush);
  meadow.addEventListener("pointermove", brush);
  meadow.addEventListener("pointerleave", () => {
    previous = undefined;
  });
  motion.addEventListener("change", stop);
  document.addEventListener("visibilitychange", stop);
}

const meadow = document.querySelector<HTMLElement>(".forest-bottom");
if (meadow) void init(meadow);
