import { Github, Instagram, Linkedin, Slack } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const profile = {
  name: "Michal Prostinák",
  email: "prostinakmichal@icloud.com",
};

export const contactProfiles: {
  label: string;
  value: string;
  icon: LucideIcon;
  href?: string;
}[] = [
  { label: "Hack Club Slack", value: "@michael", icon: Slack },
  {
    label: "Instagram",
    value: "prostinakmichal",
    icon: Instagram,
    href: "https://www.instagram.com/prostinakmichal/",
  },
  {
    label: "LinkedIn",
    value: profile.name,
    icon: Linkedin,
    href: "https://www.linkedin.com/in/michal-prostinák-974038448/",
  },
  {
    label: "GitHub",
    value: "michalprostinak",
    icon: Github,
    href: "https://github.com/michalprostinak",
  },
];
