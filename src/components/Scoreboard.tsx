import { dashboard } from "@/lib/dashboard";

// The one scoreboard used on the home page and the dashboard, so the numbers
// can never disagree. Everything comes from content/dashboard.json.
export default function Scoreboard() {
  const o = dashboard.overall;
  const tiles: [number, string][] = [
    [o.critical, "critical"],
    [o.high, "high"],
    [o.medium, "medium"],
    [o.informative, "informative"],
  ];
  const names = o.platformNames;
  const platformList =
    names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];

  return (
    <div>
      <div className="card grid grid-cols-4 divide-x divide-muted/15 overflow-hidden">
        {tiles.map(([n, label]) => (
          <div key={label} className="px-3 sm:px-5 py-5 min-w-0">
            <p className="text-3xl font-semibold tracking-tight">{n}</p>
            <p className="text-xs text-muted mt-1">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted leading-relaxed">
        {o.confirmed} confirmed findings across {platformList}
        {o.duplicates > 0 ? `, plus ${o.duplicates} duplicates` : ""}. {o.disclosed} are disclosed with
        the program&apos;s permission; the other {o.held} are held until cleared. Informative counts
        reports closed as informative.
      </p>
    </div>
  );
}
