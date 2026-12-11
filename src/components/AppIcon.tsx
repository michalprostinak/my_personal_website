import { application } from "../data/applications";
import type { AppId } from "../types";
export function AppIcon({ id }: { id: AppId }) {
  const app = application(id);
  const Icon = app.icon;
  return (
    <span className={`app-icon ${app.color}`} aria-hidden="true">
      <Icon size={29} strokeWidth={1.65} />
    </span>
  );
}
