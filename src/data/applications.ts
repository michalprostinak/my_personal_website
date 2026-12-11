import {
  UserRound,
  NotebookPen,
  CookingPot,
  Mail,
  BookOpen,
} from "lucide-react";
import type { AppId } from "../types";

export const applications = [
  { id: "about", icon: UserRound, color: "blue" },
  { id: "blog", icon: NotebookPen, color: "journal" },
  { id: "books", icon: BookOpen, color: "books" },
  { id: "recipes", icon: CookingPot, color: "recipes" },
  { id: "contact", icon: Mail, color: "mail" },
] as const;

export function application(id: AppId) {
  return applications.find((app) => app.id === id)!;
}
