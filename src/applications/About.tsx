import { usePreferences } from "../hooks/usePreferences";
import { profile } from "../data/profile";
import type { AppId } from "../types";

export function About({ open }: { open: (id: AppId) => void }) {
  const { t } = usePreferences();

  return (
    <div className="app-page about-app">
      <p className="profile-name">{profile.name}</p>
      <h1>{t("aboutTitle")}</h1>
      <p className="body-large">
        Hi! I'm Michael, a student from Slovakia interested in technology and
        programming.
      </p>
      <p className="body-large">
        I'm the leader of <strong>Hack Club Melčice</strong>, a student-led
        programming community where young people learn by creating their own
        projects.
      </p>
      <p className="body-large">
        I enjoy building websites, exploring new technologies, solving problems,
        and experimenting with AI – especially building and running my own locally
        hosted AI models. I'm particularly interested in software development and
        generative AI.
      </p>
      <p className="body-large">
        Outside of coding, I enjoy learning languages, reading, going out with my
        dog, and especially writing and listening to music.
      </p>
      <button className="secondary-button" onClick={() => open("contact")}>
        {t("sayHello")}
      </button>
    </div>
  );
}
