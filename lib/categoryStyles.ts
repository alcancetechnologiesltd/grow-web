import {
  Bot,
  Search,
  Video,
  MessageSquare,
  Workflow,
  Briefcase,
  GraduationCap,
  Code,
  Sparkles,
  Cloud,
  AppWindow,
  ShieldCheck,
  Terminal,
  Megaphone,
  BarChart3,
} from "lucide-react";

type Style = {
  icon?: any;
  bgColor: string;
  textColor: string;
};

const map: Record<string, Style> = {
  "ai-automation": { icon: Workflow, bgColor: "#FFE0B2", textColor: "#BF360C" },
  "ai-research-assistant": {
    icon: Search,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
  "ai-content-creation": {
    icon: Video,
    bgColor: "#FFCCBC",
    textColor: "#BF360C",
  },
  "prompt-engineering": {
    icon: MessageSquare,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
  "ai-chatbots": { icon: Bot, bgColor: "#FFECB3", textColor: "#E65100" },
  "no-code-ai-apps": {
    icon: Sparkles,
    bgColor: "#FFCCBC",
    textColor: "#BF360C",
  },
  "ai-for-business": {
    icon: Briefcase,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
  "ai-career-skills": {
    icon: GraduationCap,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
  "web-development": {
    icon: Code,
    bgColor: "#E0F2FE",
    textColor: "#0369A1",
  },
  // Live category slugs added since the list above was written.
  "ai-research": { icon: Search, bgColor: "#FFECB3", textColor: "#E65100" },
  "ai-app-building": {
    icon: AppWindow,
    bgColor: "#FFCCBC",
    textColor: "#BF360C",
  },
  programming: { icon: Terminal, bgColor: "#E0F2FE", textColor: "#0369A1" },
  "cyber-security": {
    icon: ShieldCheck,
    bgColor: "#DCFCE7",
    textColor: "#15803D",
  },
  "devops-cloud": { icon: Cloud, bgColor: "#E0F2FE", textColor: "#0369A1" },
  "data-analytics": {
    icon: BarChart3,
    bgColor: "#EDE9FE",
    textColor: "#6D28D9",
  },
  "digital-marketing": {
    icon: Megaphone,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
};

const defaultStyle: Style = {
  icon: undefined,
  bgColor: "#F3F4F6",
  textColor: "#111827",
};

export function getCategoryStyle(key?: string): Style {
  if (!key) return defaultStyle;
  const k = key.toLowerCase();
  return map[k] ?? map[k.replace(/\s+/g, "-")] ?? defaultStyle;
}

export default getCategoryStyle;
