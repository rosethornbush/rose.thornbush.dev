const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initTools() {
  const tools = Array.from(document.querySelectorAll<HTMLButtonElement>(".tool"));
  if (!tools.length) return;

  const closeAll = (except?: HTMLButtonElement) => {
    for (const tool of tools) {
      if (tool === except) continue;
      tool.classList.remove("is-open");
    }
  };

  for (const tool of tools) {
    tool.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = !tool.classList.contains("is-open");
      closeAll(tool);
      tool.classList.toggle("is-open", open);
    });
  }

  document.addEventListener("click", () => closeAll());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAll();
  });
}

function initLinkPreviews() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-preview]"));
  if (!links.length) return;

  const card = document.createElement("div");
  card.className = "link-preview";
  card.setAttribute("aria-hidden", "true");

  const image = document.createElement("img");
  image.alt = "";
  image.decoding = "async";
  image.width = 238;
  image.height = 149;

  const label = document.createElement("span");
  label.className = "link-preview__label";

  card.appendChild(image);
  card.appendChild(label);
  document.body.appendChild(card);

  let active: HTMLAnchorElement | null = null;
  let pointerX = 0;
  let pointerY = 0;
  let frame = 0;

  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

  const place = (x: number, y: number) => {
    const margin = 12;
    const gap = 18;
    const width = card.offsetWidth || 248;
    const height = card.offsetHeight || 190;
    let left = x + gap;
    let top = y + gap;
    if (left + width + margin > window.innerWidth) left = x - width - gap;
    if (top + height + margin > window.innerHeight) top = y - height - gap;
    left = clamp(left, margin, Math.max(margin, window.innerWidth - width - margin));
    top = clamp(top, margin, Math.max(margin, window.innerHeight - height - margin));
    card.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  };

  const show = (link: HTMLAnchorElement, x: number, y: number) => {
    active = link;
    const src = link.dataset.preview;
    if (src && image.getAttribute("src") !== src) image.src = src;
    label.textContent = link.dataset.previewLabel ?? "";
    card.classList.add("is-visible");
    place(x, y);
  };

  const hide = () => {
    active = null;
    card.classList.remove("is-visible");
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch" || !active) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (active) place(pointerX, pointerY);
    });
  };

  for (const link of links) {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      show(link, event.clientX, event.clientY);
    });
    link.addEventListener("pointerleave", hide);
    link.addEventListener("focus", () => {
      const rect = link.getBoundingClientRect();
      show(link, rect.right, rect.top);
    });
    link.addEventListener("blur", hide);
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("blur", hide);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  });

  const preload = () => {
    for (const link of links) {
      const src = link.dataset.preview;
      if (!src) continue;
      const preloadImage = new Image();
      preloadImage.src = src;
    }
  };

  window.setTimeout(preload, 900);
}

interface FlowerState {
  el: SVGGElement;
  x: number;
  y: number;
  cx: number;
  cy: number;
  cr: number;
  vx: number;
  vy: number;
  vr: number;
  tx: number;
  ty: number;
  tr: number;
  qx: number;
  qy: number;
  qr: number;
}

function initMeadow() {
  const forest = document.querySelector<HTMLElement>(".forest--full");
  const svg = forest?.querySelector<SVGSVGElement>("svg.forest-svg");
  const flowers = Array.from(forest?.querySelectorAll<SVGGElement>(".flower") ?? []);
  if (!forest || !svg || !flowers.length || reducedMotion.matches) return;

  const VIEW_WIDTH = 320;
  const VIEW_HEIGHT = 396;
  const RADIUS = 26;
  const MEADOW_TOP = 292;
  const STEP = 0.5;

  const states: FlowerState[] = flowers.map((el) => ({
    el,
    x: Number(el.dataset.x ?? 0),
    y: Number(el.dataset.y ?? 0),
    cx: 0,
    cy: 0,
    cr: 0,
    vx: 0,
    vy: 0,
    vr: 0,
    tx: 0,
    ty: 0,
    tr: 0,
    qx: 0,
    qy: 0,
    qr: 0,
  }));

  let frame = 0;
  let pointerActive = false;
  let pointerX = 0;
  let pointerY = 0;

  const setTargets = () => {
    for (const state of states) {
      if (!pointerActive) {
        state.tx = 0;
        state.ty = 0;
        state.tr = 0;
        continue;
      }

      const dx = state.x - pointerX;
      const dy = state.y - pointerY;
      const distance = Math.hypot(dx, dy);

      if (distance >= RADIUS) {
        state.tx = 0;
        state.ty = 0;
        state.tr = 0;
        continue;
      }

      const falloff = 1 - distance / RADIUS;
      const nx = dx / (distance || 1);
      const ny = dy / (distance || 1);

      state.tx = Math.max(-2.5, Math.min(2.5, nx * falloff * 2.8));
      state.ty = Math.max(-1.2, Math.min(1.2, ny * falloff * 1.4));
      state.tr = Math.max(-11, Math.min(11, nx * falloff * 12));
    }
  };

  const tick = () => {
    frame = 0;
    let moving = false;

    for (const state of states) {
      state.vx = (state.vx + (state.tx - state.cx) * 0.2) * 0.7;
      state.vy = (state.vy + (state.ty - state.cy) * 0.2) * 0.7;
      state.vr = (state.vr + (state.tr - state.cr) * 0.2) * 0.7;
      state.cx += state.vx;
      state.cy += state.vy;
      state.cr += state.vr;

      const qx = Math.round(state.cx / STEP) * STEP;
      const qy = Math.round(state.cy / STEP) * STEP;
      const qr = Math.round(state.cr / 3) * 3;

      if (qx !== state.qx || qy !== state.qy || qr !== state.qr) {
        state.qx = qx;
        state.qy = qy;
        state.qr = qr;
        state.el.style.transform = `translate(${qx}px, ${qy}px) rotate(${qr}deg)`;
      }

      if (
        Math.abs(state.cx - state.tx) > 0.02 ||
        Math.abs(state.cy - state.ty) > 0.02 ||
        Math.abs(state.cr - state.tr) > 0.15 ||
        Math.abs(state.vx) + Math.abs(state.vy) + Math.abs(state.vr) > 0.03
      ) {
        moving = true;
      }
    }

    if (moving) frame = requestAnimationFrame(tick);
  };

  const start = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;

    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT;

    if (x < -RADIUS || x > VIEW_WIDTH + RADIUS || y < MEADOW_TOP) {
      if (pointerActive) {
        pointerActive = false;
        setTargets();
        start();
      }
      return;
    }

    pointerX = x;
    pointerY = y;
    pointerActive = true;
    setTargets();
    start();
  };

  const release = () => {
    if (!pointerActive) return;
    pointerActive = false;
    setTargets();
    start();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", release);
  window.addEventListener("blur", release);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) release();
  });
}

initTools();
initLinkPreviews();
initMeadow();
