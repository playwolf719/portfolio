import {
  Atom,
  ChartLineUp,
  Cloud,
  Code,
  Database,
  Gauge,
  GitBranch,
  Stack,
} from "@phosphor-icons/react";

export const profileLinks = {
  email: "playwolf719@163.com",
  github: "https://github.com/playwolf719",
  bilibili: "https://space.bilibili.com/86627040",
  youtube: "https://www.youtube.com/@playwolf719",
  openks: "https://github.com/ZJU-OpenKS/OpenKS",
};

export const companyLinks = {
  hireez: "https://hireez.com/",
};

export const sideProjects = [
  {
    id: "glintab",
    name: "Glintab",
    github: "https://github.com/playwolf719/glintab",
    chromeStore: "https://chromewebstore.google.com/detail/kcgimehlklmemfmbhocejoongjpgljog",
    screenshots: ["bilibili", "youtube", "summary"],
  },
  {
    id: "funcode",
    name: "FunCode",
    github: "https://github.com/playwolf719/funcode",
    screenshots: ["workbench", "files"],
  },
  {
    id: "facev2",
    name: "Face3d",
    demo: "https://face3d.playwolf719.workers.dev/",
    screenshots: ["overview", "turnaround", "comparison", "adjustments"],
  },
  {
    id: "room3d",
    name: "Room3D",
    demo: "https://room3d.playwolf719.workers.dev/",
    screenshots: ["model", "views", "editor", "comparison"],
  },
];

// Text content lives in src/i18n/locales/*.json. Only structural/icon
// data that doesn't vary by language stays here, keyed to match the
// `id` field of the corresponding translation entries.
export const capabilityIcons = {
  "ai-platform": Atom,
  "multi-agent": GitBranch,
  "enterprise-workflow": Stack,
};

export const technologyIcons = {
  lang: Code,
  ai: Atom,
  bigdata: ChartLineUp,
  storage: Database,
  cloud: Cloud,
  observability: Gauge,
};
