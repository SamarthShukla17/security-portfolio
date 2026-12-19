import Link from "next/link";
import Scoreboard from "./Scoreboard";

export default function DashboardSummary() {
  return (
    <section className="max-w-3xl mx-auto px-4 py-14">
      <div className="flex items-baseline justify-between mb-5">
        <h2 className="eyebrow">Track record</h2>
        <Link href="/dashboard" className="text-sm">
          Full dashboard →
        </Link>
      </div>
      <Scoreboard />
    </section>
  );
}
