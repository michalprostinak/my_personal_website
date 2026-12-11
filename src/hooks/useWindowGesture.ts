import { useEffect, useRef } from "react";
import type { Dispatch, PointerEvent } from "react";
import type { DesktopWindow } from "../types";
import type { WindowAction } from "./windowState";
import { fitBounds, resizeBounds } from "./windowGeometry";
import type { WindowBounds } from "./windowGeometry";

export function useWindowGesture(
  win: DesktopWindow,
  dispatch: Dispatch<WindowAction>,
) {
  const layer = useRef<HTMLDivElement>(null);
  const gesture = useRef<{
    pointer: number;
    startX: number;
    startY: number;
    original: WindowBounds;
    next: WindowBounds;
    edge: string;
    vw: number;
    vh: number;
    target: HTMLElement;
  } | null>(null);
  const frame = useRef(0);
  function draw() {
    frame.current = 0;
    if (!layer.current || !gesture.current) return;
    const { x, y, width, height } = gesture.current.next;
    layer.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (gesture.current.edge !== "move") {
      layer.current.style.width = `${width}px`;
      layer.current.style.height = `${height}px`;
    }
  }
  function finish() {
    const current = gesture.current;
    if (!current) return;
    cancelAnimationFrame(frame.current);
    draw();
    gesture.current = null;
    layer.current?.removeAttribute("data-interacting");
    layer.current?.closest(".os")?.removeAttribute("data-interacting");
    if (current.target.hasPointerCapture(current.pointer))
      current.target.releasePointerCapture(current.pointer);
    dispatch({ type: "bounds", id: win.id, ...current.next });
  }
  useEffect(() => {
    const desktop = layer.current?.closest(".os");
    return () => {
      cancelAnimationFrame(frame.current);
      desktop?.removeAttribute("data-interacting");
    };
  }, []);
  function start(event: PointerEvent<HTMLElement>, edge: string) {
    if (
      win.maximized ||
      innerWidth <= 700 ||
      event.button !== 0 ||
      (edge === "move" && (event.target as HTMLElement).closest("button"))
    )
      return;
    event.preventDefault();
    const original = {
      x: win.x,
      y: win.y,
      width: win.width,
      height: win.height,
    };
    gesture.current = {
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      original,
      next: original,
      edge,
      vw: innerWidth,
      vh: innerHeight,
      target: event.currentTarget,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    layer.current?.setAttribute("data-interacting", edge);
    layer.current?.closest(".os")?.setAttribute("data-interacting", "true");
  }
  function move(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (!current || current.pointer !== event.pointerId) return;
    const dx = event.clientX - current.startX,
      dy = event.clientY - current.startY;
    current.next =
      current.edge === "move"
        ? fitBounds(
            {
              ...current.original,
              x: current.original.x + dx,
              y: current.original.y + dy,
            },
            current.vw,
            current.vh,
          )
        : resizeBounds(
            current.original,
            current.edge,
            dx,
            dy,
            current.vw,
            current.vh,
          );
    if (!frame.current) frame.current = requestAnimationFrame(draw);
  }
  return { layer, start, move, finish };
}
