import { useCallback, useEffect, useReducer } from "react";
import { windowReducer } from "./windowState";
import type { AppId } from "../types";
export function useWindows() {
  const [windows, dispatch] = useReducer(windowReducer, []);
  const open = useCallback(
    (id: AppId) =>
      dispatch({
        type: "open",
        id,
        width: window.innerWidth,
        height: window.innerHeight,
      }),
    [],
  );
  useEffect(() => {
    const resize = () =>
      dispatch({
        type: "resize",
        width: window.innerWidth,
        height: window.innerHeight,
      });
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const active = windows
    .filter((w) => !w.minimized)
    .sort((a, b) => b.z - a.z)[0]?.id;
  return { windows, dispatch, open, active };
}
