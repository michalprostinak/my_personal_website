import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, PanelsTopLeft, Command, X } from "lucide-react";
import { usePreferences } from "../hooks/usePreferences";
import type { AppId } from "../types";
import { applications } from "../data/applications";
import { ControlCenter } from "./ControlCenter";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      setNow(new Date());
      timer = setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    timer = setTimeout(tick, 60000 - (Date.now() % 60000));
    return () => clearTimeout(timer);
  }, []);
  return (
    <time dateTime={now.toISOString()}>
      <span className="menu-date">
        {new Intl.DateTimeFormat("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }).format(now)}
      </span>
      <span>
        {new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now)}
      </span>
    </time>
  );
}

export function MenuBar({
  active,
  showDesktop,
  panel,
  setPanel,
}: {
  active?: AppId;
  showDesktop: () => void;
  panel: "control" | "shortcuts" | null;
  setPanel: React.Dispatch<
    React.SetStateAction<"control" | "shortcuts" | null>
  >;
}) {
  const { t } = usePreferences();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  function close() {
    setPanel(null);
    trigger.current?.focus();
  }
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && panel) close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);
  function toggle(value: "control" | "shortcuts", button: HTMLButtonElement) {
    trigger.current = button;
    setPanel((current) => (current === value ? null : value));
  }
  return (
    <div className="menu-layer" ref={root}>
      <header className="menu-bar">
        <div className="menu-left">
          <button
            className="menu-icon"
            aria-label="Show desktop"
            title="Show desktop"
            onClick={() => {
              showDesktop();
              setPanel(null);
            }}
          >
            <PanelsTopLeft size={17} />
          </button>
          <span className="current-app">{t(active || "desktop")}</span>
        </div>
        <div className="menu-right">
          <button
            className="menu-icon shortcuts-trigger"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts"
            aria-expanded={panel === "shortcuts"}
            onClick={(event) => toggle("shortcuts", event.currentTarget)}
          >
            <Command size={16} />
          </button>
          <button
            className={`menu-icon ${panel === "control" ? "pressed" : ""}`}
            aria-label="Control Center"
            title="Control Center"
            aria-expanded={panel === "control"}
            aria-controls="control-center"
            onClick={(event) => toggle("control", event.currentTarget)}
          >
            <SlidersHorizontal size={18} />
          </button>
          <Clock />
        </div>
      </header>
      {panel && (
        <div key={panel} className="menu-popover">
          {panel === "control" ? (
            <ControlCenter close={close} />
          ) : (
            <div
              className="shortcut-help glass"
              role="dialog"
              aria-label="Keyboard shortcuts"
            >
              <div className="control-heading">
                <h2>Keyboard shortcuts</h2>
                <button
                  className="icon-button"
                  aria-label="Close shortcuts"
                  autoFocus
                  onClick={close}
                >
                  <X size={16} />
                </button>
              </div>
              <dl>
                <div>
                  <dt>Open an app</dt>
                  <dd>⌥ 1–{applications.length}</dd>
                </div>
                <div>
                  <dt>Minimize window</dt>
                  <dd>⌥ M</dd>
                </div>
                <div>
                  <dt>Close window</dt>
                  <dd>⌥ W</dd>
                </div>
                <div>
                  <dt>Dismiss menu</dt>
                  <dd>Esc</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
