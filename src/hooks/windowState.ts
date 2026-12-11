import { clampPosition, fitBounds, windowGeometry } from "./windowGeometry.ts";
import type { AppId, DesktopWindow } from "../types";
export type WindowAction =
  | { type: "open"; id: AppId; width: number; height: number }
  | { type: "focus" | "close" | "minimize" | "maximize"; id: AppId }
  | { type: "move"; id: AppId; x: number; y: number }
  | {
      type: "bounds";
      id: AppId;
      x: number;
      y: number;
      width: number;
      height: number;
    }
  | { type: "desktop" }
  | { type: "resize"; width: number; height: number };
export function windowReducer(
  state: DesktopWindow[],
  action: WindowAction,
): DesktopWindow[] {
  const top = Math.max(0, ...state.map((w) => w.z)) + 1;
  if (action.type === "desktop")
    return state.map((w) => ({ ...w, minimized: true }));
  if (action.type === "resize")
    return state.map((w) => ({
      ...w,
      ...fitBounds(w, action.width, action.height),
    }));
  if (action.type === "close") return state.filter((w) => w.id !== action.id);
  if (action.type === "open") {
    if (state.some((w) => w.id === action.id))
      return state.map((w) =>
        w.id === action.id ? { ...w, minimized: false, z: top } : w,
      );
    const { width, height, minY, maxY } = windowGeometry(
      action.width,
      action.height,
    );
    const position = clampPosition(
      (action.width - width) / 2 + state.length * 18,
      (minY + maxY) / 2 + state.length * 18,
      action.width,
      action.height,
    );
    return [
      ...state,
      {
        id: action.id,
        ...position,
        width,
        height,
        z: top,
        minimized: false,
        maximized: false,
      },
    ];
  }
  return state.map((win) => {
    if (win.id !== action.id) return win;

    switch (action.type) {
      case "focus":
        return { ...win, z: top };
      case "minimize":
        return { ...win, minimized: true };
      case "maximize":
        return { ...win, maximized: !win.maximized, z: top };
      case "bounds":
        return {
          ...win,
          x: action.x,
          y: action.y,
          width: action.width,
          height: action.height,
        };
      case "move":
        return { ...win, x: action.x, y: action.y };
    }
    return win;
  });
}
