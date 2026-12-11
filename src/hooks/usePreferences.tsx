import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { strings } from "../data/strings";
import type { StringKey } from "../data/strings";
import { defaults, readPreferences } from "./preferences";
import type { Preferences } from "./preferences";

const t = (key: StringKey) => strings[key];
const Context = createContext<{
  prefs: Preferences;
  theme: "light" | "dark";
  reducedMotion: boolean;
  set: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  reset: () => void;
  t: typeof t;
} | null>(null);

function read(): Preferences {
  try {
    return readPreferences(
      JSON.parse(localStorage.getItem("site.preferences") || "null"),
    );
  } catch {
    return { ...defaults };
  }
}
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(read);
  const [systemDark, setSystemDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [systemReduced, setSystemReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const theme =
    prefs.theme === "system" ? (systemDark ? "dark" : "light") : prefs.theme;
  const reducedMotion = prefs.reduceMotion || Boolean(systemReduced);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    try {
      localStorage.setItem("site.preferences", JSON.stringify(prefs));
    } catch {}
  }, [prefs]);
  const set = useCallback(
    <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
      setPrefs((previous) => ({ ...previous, [key]: value }));
    },
    [],
  );
  const reset = useCallback(() => setPrefs({ ...defaults }), []);
  const value = useMemo(
    () => ({ prefs, theme, reducedMotion, set, reset, t }),
    [prefs, theme, reducedMotion, set, reset],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw Error("PreferencesProvider is missing");
  return value;
}
