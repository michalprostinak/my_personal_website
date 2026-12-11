import { applications } from "../data/applications";
import { usePreferences } from "../hooks/usePreferences";
import type { AppId, DesktopWindow } from "../types";
import { useDockMagnification } from "../hooks/useDockMagnification";
import { AppIcon } from "./AppIcon";
export function Dock({
  windows,
  open,
  active,
  suspended,
}: {
  windows: DesktopWindow[];
  open: (id: AppId) => void;
  active?: AppId;
  suspended: boolean;
}) {
  const { t, reducedMotion } = usePreferences();
  const dock = useDockMagnification(suspended, reducedMotion);
  return (
    <nav
      ref={dock}
      className={`dock ${suspended ? "suspended" : ""}`}
      aria-label="Dock"
    >
      <div className="dock-glass glass" aria-hidden="true" />
      <div className="dock-inner">
        {applications.map((app) => (
          <button
            key={app.id}
            className={`dock-item ${active === app.id ? "active" : ""}`}
            onClick={() => open(app.id)}
            aria-label={t(app.id)}
            aria-pressed={active === app.id}
          >
            <span className="dock-tooltip">{t(app.id)}</span>
            <AppIcon id={app.id} />
            <span
              className={`running-dot ${windows.some((win) => win.id === app.id) ? "visible" : ""}`}
            />
          </button>
        ))}
      </div>
    </nav>
  );
}
