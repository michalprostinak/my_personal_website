export const wallpapers = [
  { id: "graphite", name: "Graphite", color: "#4d586b" },
  { id: "pacific", name: "Pacific", color: "#12449a" },
  { id: "solstice", name: "Solstice", color: "#c74a30" },
  { id: "iris", name: "Iris", color: "#6852b8" },
] as const;
export type Wallpaper = (typeof wallpapers)[number]["id"];
