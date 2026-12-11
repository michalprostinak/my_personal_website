import { usePreferences } from "../hooks/usePreferences";
import { profile } from "../data/profile";
import type { AppId } from "../types";

export function About({ open }: { open: (id: AppId) => void }) {
  const { t } = usePreferences();

  return (
    <div className="app-page about-app">
      <p className="profile-name">{profile.name}</p>
      <h1>{t("aboutTitle")}</h1>
      <p className="body-large">{t("aboutText")}</p>
      <button className="secondary-button" onClick={() => open("contact")}>
        {t("sayHello")}
      </button>
    </div>
  );
}
