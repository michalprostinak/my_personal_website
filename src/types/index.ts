export type AppId =
  | "about"
  | "blog"
  | "books"
  | "recipes"
  | "contact";

export interface DesktopWindow {
  id: AppId;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

export interface ContentEntry {
  id: string;
  collection: "journal" | "recipes" | "books";
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  date: string;
  meta: string;
  searchText: string;
  html: string;
  book?: {
    author: string;
    genre: string;
    rating: number | null;
    readDate: string;
  };
}
