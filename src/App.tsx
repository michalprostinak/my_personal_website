import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MenuBar } from "./components/MenuBar";
import { Dock } from "./components/Dock";
import { Window } from "./components/Window";
import { useWindows } from "./hooks/useWindows";
import { usePreferences } from "./hooks/usePreferences";
import { applications } from "./data/applications";
import { About } from "./applications/About";
import { Contact } from "./applications/Contact";
import { profile } from "./data/profile";
import type { AppId } from "./types";

const Blog = lazy(() => import("./applications/Blog"));
const Books = lazy(() => import("./applications/Books"));
const Recipes = lazy(() => import("./applications/Recipes"));

export default function App() {
  const { prefs, theme, reducedMotion, t } = usePreferences();
  const { windows, dispatch, open: openWindow, active } = useWindows();
  const [panel, setPanel] = useState<"control" | "shortcuts" | null>(null);
  const open = useCallback(
    (id: AppId) => {
      setPanel(null);
      openWindow(id);
    },
    [openWindow],
  );
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const appNumber = /^Digit[1-9]$/.test(e.code)
        ? Number(e.code.slice(5))
        : 0;
      if (appNumber >= 1 && appNumber <= applications.length) {
        e.preventDefault();
        open(applications[appNumber - 1].id);
      }
      if (active && e.code === "KeyM") {
        e.preventDefault();
        dispatch({ type: "minimize", id: active });
      }
      if (active && e.code === "KeyW") {
        e.preventDefault();
        dispatch({ type: "close", id: active });
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [active, dispatch, open]);
  const appContent = useMemo(
    () => ({
      about: <About open={open} />,
      blog: (
        <Suspense fallback={<p className="app-loading">Loading…</p>}>
          <Blog />
        </Suspense>
      ),
      books: (
        <Suspense fallback={<p className="app-loading">Loading…</p>}>
          <Books />
        </Suspense>
      ),
      recipes: (
        <Suspense fallback={<p className="app-loading">Loading…</p>}>
          <Recipes />
        </Suspense>
      ),
      contact: <Contact />,
    }),
    [open],
  );
  return (
    <div
      className={`os theme-${theme} wallpaper-${prefs.wallpaper} ${reducedMotion ? "reduce-motion" : ""}`}
    >
      <div className="wallpaper" aria-hidden="true" />
      <MenuBar
        active={active}
        panel={panel}
        setPanel={setPanel}
        showDesktop={() => dispatch({ type: "desktop" })}
      />
      <main className="desktop" aria-label={t("desktop")}>
        <div className="desktop-greeting">
          <h1>{profile.name}</h1>
          <button className="desktop-about" onClick={() => open("about")}>
            {t("moreAboutMe")}
          </button>
        </div>

        {windows.map((win) => (
          <Window
            key={win.id}
            win={win}
            active={active === win.id}
            dispatch={dispatch}
          >
            {appContent[win.id]}
          </Window>
        ))}
      </main>
      <Dock
        windows={windows}
        open={open}
        active={active}
        suspended={panel !== null}
      />
    </div>
  );
}
