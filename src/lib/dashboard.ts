import data from "../../content/dashboard.json";

export type DashboardSeverity = "Critical" | "High" | "Medium" | "Low";

export interface DashboardFinding {
  id: string;
  title: string;
  severity: DashboardSeverity;
  platform: string;
  program: string;
  slug: string;
}

export interface DashboardPlatform {
  name: string;
  profile: string;
  report?: string;
}

export interface UndisclosedSeverityCount {
  severity: string;
  count: number;
}

export interface PracticeEntry {
  name: string;
  kind: string;
  rank: number;
  players?: number;
  title?: string;
  solved: number;
  total?: number;
  asOf: string;
  profile: string;
  // Only entries marked featured appear on the home-page hero.
  featured?: boolean;
}

const findings = data.findings as DashboardFinding[];
const practice = data.practice as PracticeEntry[];
const undisclosed = data.confirmedUndisclosed as {
  severityKnown: UndisclosedSeverityCount[];
  duplicates?: number;
};
const platforms = data.platforms as DashboardPlatform[];

const count = (s: DashboardSeverity) =>
  findings.filter((f) => f.severity === s).length;

// Confirmed-but-undisclosed counts are stored by severity name (counts only).
const held = (severity: string) =>
  undisclosed.severityKnown.find((r) => r.severity === severity)?.count ?? 0;

const overallBySeverity = {
  critical: count("Critical") + held("Critical"),
  high: count("High") + held("High"),
  medium: count("Medium") + held("Medium"),
  low: count("Low") + held("Low"),
};
const confirmedTotal =
  overallBySeverity.critical +
  overallBySeverity.high +
  overallBySeverity.medium +
  overallBySeverity.low;

// Everything is derived from the findings list, so the totals can never
// drift from the rows shown under them.
export const dashboard = {
  updated: data.updated,
  findings,
  platforms,
  practice,
  // Counts only, by design: no program names or details until cleared.
  confirmedUndisclosed: {
    severityKnown: undisclosed.severityKnown,
    total: undisclosed.severityKnown.reduce((n, r) => n + r.count, 0),
  },
  // The scoreboard: disclosed findings plus confirmed-but-held ones, by severity.
  overall: {
    ...overallBySeverity,
    informative: held("Informative"),
    duplicates: undisclosed.duplicates ?? 0,
    // Every find, counted the way the owner counts them: confirmed findings, informative
    // reports and duplicates.
    totalFinds: confirmedTotal + held("Informative") + (undisclosed.duplicates ?? 0),
    confirmed: confirmedTotal,
    disclosed: findings.length,
    held: confirmedTotal - findings.length,
    platforms: platforms.length,
    platformNames: platforms.map((p) => p.name),
  },
  totals: {
    findings: findings.length,
    critical: count("Critical"),
    high: count("High"),
    medium: count("Medium"),
    low: count("Low"),
    platforms: platforms.length,
  },
};
