import { Check, RotateCcw, X, Sparkles } from "lucide-react";
import { usePreferences } from "../hooks/usePreferences";
import { wallpapers } from "../data/wallpapers";

export function ControlCenter({ close }: { close: () => void }) {
  const { prefs, set, reset } = usePreferences();
  return (
    <div
      className="control-center glass"
      id="control-center"
      role="dialog"
      aria-label="Control Center"
    >
      <div className="control-heading">
        <h2>Control Center</h2>
        <button
          className="icon-button"
          onClick={close}
          aria-label="Close Control Center"
          autoFocus
        >
          <X size={16} />
        </button>
      </div>
      <fieldset className="settings-section">
        <legend>Appearance</legend>
        <div className="appearance-options">
          {(["light", "dark", "system"] as const).map((theme) => (
            <label className="appearance-option" key={theme}>
              <input
                type="radio"
                name="appearance"
                checked={prefs.theme === theme}
                onChange={() => set("theme", theme)}
              />
              <span
                className={`appearance-preview preview-${theme}`}
                aria-hidden="true"
              >
                <span className="preview-window">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span>
                {theme === "system"
                  ? "Auto"
                  : theme === "light"
                    ? "Light"
                    : "Dark"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="settings-section">
        <legend>Wallpaper</legend>
        <div className="wallpaper-options">
          {wallpapers.map((wallpaper) => (
            <label className="wallpaper-option" key={wallpaper.id}>
              <input
                type="radio"
                name="wallpaper"
                checked={prefs.wallpaper === wallpaper.id}
                onChange={() => set("wallpaper", wallpaper.id)}
              />
              <span
                aria-hidden="true"
                className={`wallpaper-preview wallpaper-${wallpaper.id}`}
              >
                <span>{wallpaper.name}</span>
                {prefs.wallpaper === wallpaper.id && (
                  <Check size={16} aria-hidden="true" />
                )}
              </span>
              <span className="sr-only">{wallpaper.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="switch-row">
        <span>
          <Sparkles size={17} />
          Reduce motion
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={prefs.reduceMotion}
          onChange={(event) => set("reduceMotion", event.target.checked)}
        />
      </label>
      <button className="reset-button" onClick={reset}>
        <RotateCcw size={14} />
        Reset appearance
      </button>
    </div>
  );
}
