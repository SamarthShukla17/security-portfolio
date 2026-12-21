import { buildCadence, fmtDay } from "@/lib/cadence";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Finds per day and per week, by submission date. Compact is the home-page version
// (stats + weekly bars); the full one adds the day-by-day calendar.
export default function Cadence({ compact = false }: { compact?: boolean }) {
  const c = buildCadence();
  const s = c.stats;
  const labelEvery = c.weeks.length > 14 ? 4 : 2;

  const stats: [string, string][] = [
    [String(c.dated.total), "dated finds"],
    [`${s.activeWeeks} of ${s.weekCount}`, "weeks with a find"],
    [s.perActiveWeek.toFixed(1), "finds per active week"],
    [s.bestWeek && s.bestWeek.total > 0 ? String(s.bestWeek.total) : "0", s.bestWeek ? `best week (${fmtDay(s.bestWeek.start)})` : "best week"],
    [s.bestDay ? String(s.bestDay.total) : "0", s.bestDay ? `best day (${fmtDay(s.bestDay.date)})` : "best day"],
  ];

  return (
    <div className="cadence">
      <div className="cadence-stats card">
        {stats.map(([n, label]) => (
          <div key={label} className="cadence-stat">
            <span className="cadence-n">{n}</span>
            <span className="cadence-l">{label}</span>
          </div>
        ))}
      </div>

      <p className="eyebrow mt-6 mb-2">Per week</p>
      <div className="card cadence-weeks" role="img" aria-label="Finds per week">
        {c.weeks.map((w, i) => (
          <div key={w.start} className="cadence-col" title={`${fmtDay(w.start)} – ${fmtDay(w.end)}: ${plural(w.total, "find")}`}>
            <div className="cadence-bar">
              {w.total > 0 && (
                <div className="cadence-stack" style={{ height: `${(w.total / c.maxWeek) * 100}%` }}>
                  {w.duplicate > 0 && <span className="seg seg-dup" style={{ flexGrow: w.duplicate }} />}
                  {w.informative > 0 && <span className="seg seg-info" style={{ flexGrow: w.informative }} />}
                  {w.confirmed > 0 && <span className="seg seg-conf" style={{ flexGrow: w.confirmed }} />}
                </div>
              )}
            </div>
            <span className="cadence-tick">{i % labelEvery === 0 ? fmtDay(w.start) : ""}</span>
          </div>
        ))}
      </div>

      <div className="cadence-legend">
        <span><i className="seg seg-conf" /> confirmed</span>
        <span><i className="seg seg-info" /> informative</span>
        <span><i className="seg seg-dup" /> duplicate</span>
      </div>

      {!compact && (
        <>
          <p className="eyebrow mt-8 mb-2">Per day</p>
          <div className="card cadence-days" role="img" aria-label="Finds per day">
            <div className="cadence-grid">
              {c.days.map((col, wi) => (
                <div key={c.weeks[wi].start} className="cadence-daycol">
                  {col.map((d) => (
                    <span
                      key={d.date}
                      className={`cell ${d.future ? "cell-future" : ""} ${d.total >= 4 ? "lv4" : d.total === 3 ? "lv3" : d.total === 2 ? "lv2" : d.total === 1 ? "lv1" : "lv0"}`}
                      title={d.future ? "" : `${fmtDay(d.date)}: ${plural(d.total, "find")}`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <p className="cadence-note">Each column is a week, Monday to Sunday. Darker means more finds that day.</p>
          </div>
        </>
      )}

      <p className="mt-3 text-xs text-muted leading-relaxed">
        Counted by the day each find was submitted.{" "}
        {c.undatedTotal > 0
          ? `${c.dated.total} of the ${c.dated.total + c.undatedTotal} finds are dated; the other ${c.undatedTotal} are added as their dates are confirmed.`
          : `All ${c.dated.total} finds are dated.`}{" "}
        Last find {s.lastFind ? fmtDay(s.lastFind) : "n/a"}; data as of {fmtDay(c.asOf)}.
      </p>
    </div>
  );
}
