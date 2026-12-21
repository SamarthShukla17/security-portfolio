import { dashboard } from "@/lib/dashboard";

// The headline number on the hero. It is computed from content/dashboard.json,
// the same data as the scoreboard further down, so the two can never disagree.
// To update it, edit that one file; the "as of" date comes from it too.
export default function FindsCounter() {
  const o = dashboard.overall;
  const asOf = new Date(`${dashboard.updated}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <div className="finds-badge" role="group" aria-label={`${o.totalFinds} total finds`}>
      <span className="finds-number" aria-hidden="true">
        {o.totalFinds}
      </span>
      <span className="finds-text">
        <span className="finds-title">total finds</span>
        <span className="finds-sub">
          {o.confirmed} confirmed · {o.informative} informative
          {o.duplicates > 0 ? ` · ${o.duplicates} duplicates` : ""}
        </span>
        <span className="finds-sub">
          {o.platforms} platforms · as of {asOf}
        </span>
      </span>
    </div>
  );
}
