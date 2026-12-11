import type { Wallpaper } from "../data/wallpapers";
export type Preferences = {
  theme: "light" | "dark" | "system";
  wallpaper: Wallpaper;
  reduceMotion: boolean;
};
export const defaults: Preferences = {
  theme: "system",
  wallpaper: "graphite",
  reduceMotion: false,
};
const wallpaperMigration: Record<string, Wallpaper> = {
  dawn: "solstice",
  dusk: "iris",
  coast: "pacific",
  pacific: "pacific",
  solstice: "solstice",
  iris: "iris",
  graphite: "graphite",
};
export function readPreferences(value: unknown): Preferences {
  if (!value || typeof value !== "object") return { ...defaults };
  const stored = value as Record<string, unknown>;
  return {
    theme:
      stored.theme === "light" || stored.theme === "dark"
        ? stored.theme
        : "system",
    wallpaper:
      typeof stored.wallpaper === "string" &&
      Object.hasOwn(wallpaperMigration, stored.wallpaper)
        ? wallpaperMigration[stored.wallpaper]
        : defaults.wallpaper,
    reduceMotion: stored.reduceMotion === true,
  };
}
