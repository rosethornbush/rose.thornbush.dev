import paperIcon from "../assets/tools/paper.svg?raw";
import photoshopIcon from "../assets/tools/photoshop.svg?raw";
import reactIcon from "../assets/tools/react.svg?raw";
import typescriptIcon from "../assets/tools/typescript.svg?raw";
import xIcon from "../assets/tools/x.svg?raw";

export const tools: { name: string; icon: string; href?: string }[] = [
  { name: "Paper", icon: paperIcon },
  { name: "Photoshop", icon: photoshopIcon },
  { name: "React", icon: reactIcon },
  { name: "TypeScript", icon: typescriptIcon },
  { name: "X", icon: xIcon, href: "https://twitter.com/roseratops" },
];
