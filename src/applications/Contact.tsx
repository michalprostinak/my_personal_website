import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { contactProfiles, profile } from "../data/profile";
import { usePreferences } from "../hooks/usePreferences";
import { AppHeading } from "./Shared";

export function Contact() {
  const { t } = usePreferences();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyState("copied");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopyState("idle"), 2200);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div className="app-page contact-app">
      <AppHeading title={t("contactTitle")} intro={t("contactIntro")} />
      <div className="contact-row">
        <Mail className="contact-icon" size={21} strokeWidth={1.7} aria-hidden="true" />
        <div>
          <span>{t("email")}</span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <button
          className={`icon-button copy-button ${copyState === "copied" ? "copied" : ""}`}
          onClick={copyEmail}
          aria-label={t(copyState === "copied" ? "copied" : "copy")}
        >
          {copyState === "copied" ? <Check size={18} /> : <Copy size={18} />}
        </button>
      </div>
      {contactProfiles.map(({ label, value, href, icon: Icon }) => (
        <div className="contact-row" key={label}>
          <Icon className="contact-icon" size={21} strokeWidth={1.7} aria-hidden="true" />
          <div>
            <span>{label}</span>
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {value}
              </a>
            ) : (
              <p>{value}</p>
            )}
          </div>
        </div>
      ))}
      <p role="status" className="copy-status">
        {copyState === "copied"
          ? t("copied")
          : copyState === "error"
            ? t("copyError")
            : ""}
      </p>
    </div>
  );
}
