export function AppHeading({
  title,
  intro,
}: {
  title: string;
  intro?: string;
}) {
  return (
    <div className="app-heading">
      <h1>{title}</h1>
      {intro && <p className="intro-copy">{intro}</p>}
    </div>
  );
}
