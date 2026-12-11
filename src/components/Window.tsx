import { memo, useEffect, useRef } from "react";
import type { ReactNode, Dispatch } from "react";
import { Minus, Maximize2, Minimize2, X } from "lucide-react";
import type { DesktopWindow } from "../types";
import type { WindowAction } from "../hooks/windowState";
import { useWindowGesture } from "../hooks/useWindowGesture";
import { resizeBounds } from "../hooks/windowGeometry";
import { application } from "../data/applications";
import { usePreferences } from "../hooks/usePreferences";

export const Window = memo(function Window({
  win,
  active,
  dispatch,
  children,
}: {
  win: DesktopWindow;
  active: boolean;
  dispatch: Dispatch<WindowAction>;
  children: ReactNode;
}) {
  const { t } = usePreferences();
  const Icon = application(win.id).icon;
  const ref = useRef<HTMLElement>(null);
  const { layer, start, move, finish } = useWindowGesture(win, dispatch);
  useEffect(() => {
    if (active && !win.minimized) ref.current?.focus({ preventScroll: true });
  }, [active, win.minimized]);
  const action = (type: "close" | "minimize" | "maximize") =>
    dispatch({ type, id: win.id });
  return (
    <div
      ref={layer}
      className={`window-position ${win.maximized ? "maximized" : ""}`}
      style={{
        transform: `translate3d(${win.maximized ? 12 : win.x}px,${win.maximized ? 44 : win.y}px,0)`,
        width: win.maximized ? "calc(100vw - 24px)" : win.width,
        height: win.maximized ? "calc(100dvh - 144px)" : win.height,
        zIndex: 20 + win.z,
      }}
      hidden={win.minimized}
    >
      <section
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-labelledby={`title-${win.id}`}
        data-app={win.id}
        className={`desktop-window ${active ? "focused" : ""}`}
        onPointerDown={() => {
          if (!active) dispatch({ type: "focus", id: win.id });
        }}
        onFocusCapture={() => {
          if (!active) dispatch({ type: "focus", id: win.id });
        }}
      >
        <div
          className="window-titlebar"
          onDoubleClick={(e) => {
            if (
              innerWidth > 700 &&
              !(e.target as HTMLElement).closest("button")
            )
              action("maximize");
          }}
          onPointerDown={(e) => start(e, "move")}
          onPointerMove={move}
          onPointerUp={finish}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
        >
          <div className="traffic-lights">
            <button
              className="traffic close"
              onClick={() => action("close")}
              aria-label={`${t("close")} ${t(win.id)}`}
              title={t("close")}
            >
              <X />
            </button>
            <button
              className="traffic minimize"
              onClick={() => action("minimize")}
              aria-label={`${t("minimize")} ${t(win.id)}`}
              title={t("minimize")}
            >
              <Minus />
            </button>
            <button
              className="traffic maximize"
              onClick={() => action("maximize")}
              aria-label={`${t(win.maximized ? "restore" : "maximize")} ${t(win.id)}`}
              title={t(win.maximized ? "restore" : "maximize")}
            >
              {win.maximized ? <Minimize2 /> : <Maximize2 />}
            </button>
          </div>
          <h2 id={`title-${win.id}`}>
            <Icon size={15} />
            {t(win.id)}
          </h2>
          <span className="window-title-end" />
        </div>
        <div className="window-content">{children}</div>
      </section>
      {!win.maximized &&
        ["n", "e", "s", "w", "ne", "nw", "se", "sw"].map((edge) => (
          <div
            key={edge}
            className={`resize-handle resize-${edge}`}
            role={edge === "se" ? "button" : undefined}
            tabIndex={edge === "se" ? 0 : undefined}
            aria-label={edge === "se" ? `Resize ${t(win.id)}` : undefined}
            aria-hidden={edge !== "se" || undefined}
            onPointerDown={(e) => {
              start(e, edge);
              if (!active) dispatch({ type: "focus", id: win.id });
            }}
            onPointerMove={move}
            onPointerUp={finish}
            onPointerCancel={finish}
            onLostPointerCapture={finish}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 24 : 8;
              const dx =
                e.key === "ArrowRight"
                  ? step
                  : e.key === "ArrowLeft"
                    ? -step
                    : 0;
              const dy =
                e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
              if (dx || dy) {
                e.preventDefault();
                dispatch({
                  type: "bounds",
                  id: win.id,
                  ...resizeBounds(win, "se", dx, dy, innerWidth, innerHeight),
                });
              }
            }}
          />
        ))}
    </div>
  );
});
