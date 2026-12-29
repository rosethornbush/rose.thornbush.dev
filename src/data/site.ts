export interface Entry {
  title: string;
  description: string;
  href?: string;
  date?: string;
  preview?: string;
  previewLabel?: string;
}

export const site = {
  name: "Rose Thornbush",
  url: "https://rose.thornbush.dev",
  title: "Rose Thornbush",
  description: "a full-stack engineer in san francisco with a soft spot for design engineering.",
  ogAlt: "A pixel-art forest clearing with a small green pixel rose above the trees.",
};

export const navLinks = [
  { label: "résumé", href: "https://files.thornbush.dev/resume.pdf" },
  { label: "email", href: "mailto:roselynthornbush@gmail.com" },
];

export const intro = {
  before: "i’m a full-stack engineer in san francisco with a soft spot for design engineering",
  after: ". i spend a lot of time thinking about the little things your ai tools probably miss.",
};

export const work: Entry[] = [
  {
    title: "fragment studios",
    href: "https://www.fragmentstudios.xyz/",
    date: "june 2026 – present",
    description:
      "i work directly with community teams to build discord bots around how they moderate their servers and run events.",
    preview: "/previews/fragment.jpg",
    previewLabel: "fragmentstudios.xyz",
  },
  {
    title: "freelance",
    date: "may 2021 – present",
    description:
      "i design and build websites for clients, from figuring out how people will find their way around to coding the interactions.",
  },
];

export const workNext = {
  text: "wanna be the next person i work with?",
  links: [
    { label: "email", href: "mailto:roselynthornbush@gmail.com" },
    { label: "book a call", href: "https://cal.com/rosethornbush" },
  ],
};

export const projects: Entry[] = [
  {
    title: "embedly",
    href: "https://bot.embeds.media/",
    description:
      "sometimes you paste a tiktok into discord and all you get is a link. i built a bot that puts the video back in the chat.",
    preview: "/previews/embedly.jpg",
    previewLabel: "bot.embeds.media",
  },
  {
    title: "mousetrap",
    href: "https://mousetrap.discordtools.io/",
    description:
      "ever seen those fake mrbeast crypto giveaways on discord? i made a bot to catch them.",
    preview: "/previews/mousetrap.jpg",
    previewLabel: "mousetrap.discordtools.io",
  },
  {
    title: "discordtools.io",
    href: "https://discordtools.io/",
    description: "a few tools i made for discord users.",
    preview: "/previews/discordtools.jpg",
    previewLabel: "discordtools.io",
  },
];

export const music = {
  label: "music",
  text: "sometimes i sing a little.",
  audio: "/music/clip.mp3",
};

export const socials = [
  { label: "github", href: "https://github.com/rosethornbush" },
  { label: "twitter", href: "https://twitter.com/roseratops" },
  { label: "linkedin", href: "https://linkedin.com/in/roselyn-thornbush" },
  { label: "email", href: "mailto:roselynthornbush@gmail.com" },
];
