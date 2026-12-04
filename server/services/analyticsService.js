import Report from "../models/Report.js";
import Area from "../models/Area.js";

const VERIFIED_STAGES = ["Verified", "Authority Notified", "Work Started", "Resolved"];
const SEVERITY_SCORE = { Low: 25, Medium: 50, High: 75, Critical: 100 };

/**
 * Note on approach: for a dataset this size (a few hundred reports across
 * ~10 areas), it's simpler and just as correct to pull the relevant
 * documents once and compute derived statistics in JavaScript rather than
 * writing a dozen separate MongoDB aggregation pipelines. At a much larger
 * scale you'd push more of this math into $group/$facet aggregation
 * stages to avoid loading full collections into memory — noted here so
 * it's a deliberate choice, not an oversight.
 */

function scoreLabel(score) {
  if (score <= 20) return "Excellent";
  if (score <= 40) return "Good";
  if (score <= 60) return "Moderate";
  if (score <= 80) return "Poor";
  return "Critical";
}

/**
 * Problem Percentage — what share of all reports each category makes up.
 */
export async function getCategoryDistribution() {
  const reports = await Report.find({}, "category");
  const total = reports.length;

  const counts = {};
  for (const r of reports) counts[r.category] = (counts[r.category] || 0) + 1;

  return Object.entries(counts)
    .map(([category, count]) => ({
      category,
      count,
      percentage: total === 0 ? 0 : Math.round((count / total) * 1000) / 10,
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Area Problem Score (0-100) using the weighted formula:
 *   Report Frequency (30%) — reports per 100k residents, normalized against
 *     the worst area so the scale is relative, and population-adjusted so
 *     a big area with many reports isn't unfairly penalized vs a small one.
 *   Severity (25%) — average severity of the area's reports.
 *   Unresolved Duration (20%) — how long currently-open reports have been
 *     sitting, normalized against the worst area.
 *   Verification (15%) — share of the area's reports that passed
 *     moderation (a signal of how many are real, not spam/noise).
 *   Recent Growth (10%) — % change in report volume, last 30 days vs the
 *     30 days before that, normalized against the worst area.
 * Area Health Score is simply 100 - Problem Score.
 */
export async function getAreaScores() {
  const [areas, reports] = await Promise.all([Area.find({}), Report.find({})]);

  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now - 30 * DAY;
  const sixtyDaysAgo = now - 60 * DAY;

  const byArea = {};
  for (const r of reports) {
    (byArea[r.area] ||= []).push(r);
  }

  // --- raw (unnormalized) component values, per area ---
  const rawFreq = {};
  const rawGrowth = {};
  const rawDuration = {};

  for (const area of areas) {
    const list = byArea[area.name] || [];

    rawFreq[area.name] = (list.length / area.population) * 100000; // per 100k residents

    const recent = list.filter((r) => new Date(r.createdAt).getTime() >= thirtyDaysAgo).length;
    const previous = list.filter((r) => {
      const t = new Date(r.createdAt).getTime();
      return t >= sixtyDaysAgo && t < thirtyDaysAgo;
    }).length;
    rawGrowth[area.name] = previous === 0 ? (recent > 0 ? 100 : 0) : ((recent - previous) / previous) * 100;

    const openReports = list.filter((r) => !["Resolved", "Rejected"].includes(r.status));
    rawDuration[area.name] =
      openReports.length === 0
        ? 0
        : openReports.reduce((sum, r) => sum + (now - new Date(r.createdAt).getTime()) / DAY, 0) /
          openReports.length;
  }

  const maxFreq = Math.max(...Object.values(rawFreq), 0.0001);
  const maxGrowth = Math.max(...Object.values(rawGrowth).map((g) => Math.max(g, 0)), 1);
  const maxDuration = Math.max(...Object.values(rawDuration), 1);

  const results = areas.map((area) => {
    const list = byArea[area.name] || [];
    const total = list.length;

    const freqScore = (rawFreq[area.name] / maxFreq) * 100;
    const severityScore = total === 0 ? 0 : list.reduce((sum, r) => sum + (SEVERITY_SCORE[r.severity] || 0), 0) / total;
    const durationScore = (rawDuration[area.name] / maxDuration) * 100;

    const verifiedCount = list.filter((r) => VERIFIED_STAGES.includes(r.status)).length;
    const verificationScore = total === 0 ? 0 : (verifiedCount / total) * 100;

    const growthScore = Math.max(0, (rawGrowth[area.name] / maxGrowth) * 100);

    const problemScore =
      Math.round(
        (freqScore * 0.3 + severityScore * 0.25 + durationScore * 0.2 + verificationScore * 0.15 + growthScore * 0.1) * 10
      ) / 10;

    const resolvedCount = list.filter((r) => r.status === "Resolved").length;
    const resolutionRate = verifiedCount === 0 ? 0 : Math.round((resolvedCount / verifiedCount) * 1000) / 10;

    const catCounts = {};
    for (const r of list) catCounts[r.category] = (catCounts[r.category] || 0) + 1;
    const mostCommonProblem = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    return {
      area: area.name,
      population: area.population,
      totalReports: total,
      verifiedReports: verifiedCount,
      resolvedReports: resolvedCount,
      resolutionRate,
      problemScore,
      healthScore: Math.round((100 - problemScore) * 10) / 10,
      status: scoreLabel(problemScore),
      mostCommonProblem,
      recentGrowthPercent: Math.round(rawGrowth[area.name] * 10) / 10,
    };
  });

  return results.sort((a, b) => b.problemScore - a.problemScore);
}

/**
 * High-level numbers for the main dashboard.
 */
export async function getOverview() {
  const [totalProblems, verifiedProblems, resolvedProblems, categoryDist, areaScores] = await Promise.all([
    Report.countDocuments({}),
    Report.countDocuments({ status: { $in: VERIFIED_STAGES } }),
    Report.countDocuments({ status: "Resolved" }),
    getCategoryDistribution(),
    getAreaScores(),
  ]);

  const resolutionRate = verifiedProblems === 0 ? 0 : Math.round((resolvedProblems / verifiedProblems) * 1000) / 10;
  const mostCommonProblem = categoryDist[0]?.category || null;
  const worst = areaScores[0] || null;
  const healthiest = areaScores[areaScores.length - 1] || null;

  return {
    totalProblems,
    verifiedProblems,
    resolvedProblems,
    resolutionRate,
    mostCommonProblem,
    worstArea: worst ? { area: worst.area, problemScore: worst.problemScore, status: worst.status } : null,
    healthiestArea: healthiest ? { area: healthiest.area, healthScore: healthiest.healthScore } : null,
  };
}

/**
 * Weekly report volume + resolution counts for the last `weeks` weeks,
 * plus which category is trending hardest right now (Trend Growth formula:
 * (current period - previous period) / previous period x 100, applied per
 * category over the last 7 vs previous 7 days).
 */
export async function getTrends(weeks = 10) {
  const now = new Date();
  const DAY = 24 * 60 * 60 * 1000;

  const buckets = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const end = new Date(now.getTime() - i * 7 * DAY);
    const start = new Date(end.getTime() - 7 * DAY);
    buckets.push({ start, end, label: start.toISOString().slice(0, 10) });
  }

  const reports = await Report.find({}, "createdAt status category");

  const weeklySeries = buckets.map((b) => {
    const inBucket = reports.filter((r) => {
      const t = new Date(r.createdAt).getTime();
      return t >= b.start.getTime() && t < b.end.getTime();
    });
    return {
      weekStarting: b.label,
      reports: inBucket.length,
      resolved: inBucket.filter((r) => r.status === "Resolved").length,
    };
  });

  const sevenDaysAgo = now.getTime() - 7 * DAY;
  const fourteenDaysAgo = now.getTime() - 14 * DAY;
  const recentCounts = {};
  const prevCounts = {};

  for (const r of reports) {
    const t = new Date(r.createdAt).getTime();
    if (t >= sevenDaysAgo) recentCounts[r.category] = (recentCounts[r.category] || 0) + 1;
    else if (t >= fourteenDaysAgo) prevCounts[r.category] = (prevCounts[r.category] || 0) + 1;
  }

  let trending = null;
  for (const category of Object.keys(recentCounts)) {
    const recent = recentCounts[category];
    const previous = prevCounts[category] || 0;
    const growthPercent = previous === 0 ? (recent > 0 ? 100 : 0) : Math.round(((recent - previous) / previous) * 1000) / 10;
    if (!trending || growthPercent > trending.growthPercent) {
      trending = { category, recentCount: recent, previousCount: previous, growthPercent };
    }
  }

  return { weeklySeries, trending };
}

/**
 * Resolution Rate, overall and broken down by category.
 */
export async function getResolutionBreakdown() {
  const reports = await Report.find({}, "status category");
  const verified = reports.filter((r) => VERIFIED_STAGES.includes(r.status));
  const resolved = reports.filter((r) => r.status === "Resolved");
  const overallRate = verified.length === 0 ? 0 : Math.round((resolved.length / verified.length) * 1000) / 10;

  const byCategory = {};
  for (const r of verified) {
    byCategory[r.category] ||= { verified: 0, resolved: 0 };
    byCategory[r.category].verified++;
  }
  for (const r of resolved) {
    byCategory[r.category] ||= { verified: 0, resolved: 0 };
    byCategory[r.category].resolved++;
  }

  const categoryRates = Object.entries(byCategory)
    .map(([category, { verified, resolved }]) => ({
      category,
      verified,
      resolved,
      resolutionRate: verified === 0 ? 0 : Math.round((resolved / verified) * 1000) / 10,
    }))
    .sort((a, b) => b.resolutionRate - a.resolutionRate);

  return { overallRate, totalVerified: verified.length, totalResolved: resolved.length, categoryRates };
}

/**
 * Side-by-side comparison of two areas, reusing the same area score
 * computation so the numbers are always consistent with the rankings page.
 */
export async function compareAreas(nameA, nameB) {
  const scores = await getAreaScores();
  const a = scores.find((s) => s.area === nameA);
  const b = scores.find((s) => s.area === nameB);
  if (!a || !b) return null;
  return { a, b };
}
