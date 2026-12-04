import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Loader from "../components/common/Loader.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import ProblemChart from "../components/dashboard/ProblemChart.jsx";
import ProblemCard from "../components/problems/ProblemCard.jsx";
import { getAreaScores } from "../services/analyticsService.js";
import { getReports } from "../services/reportService.js";

export default function AreaDetails() {
  const { name } = useParams();
  const [area, setArea] = useState(null);
  const [distribution, setDistribution] = useState([]);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getAreaScores(), getReports({ area: name, limit: 6, sort: "newest" })]).then(
      ([areas, reportsData]) => {
        const found = areas.find((a) => a.area === name);
        setArea(found || null);

        const total = reportsData.reports.reduce((acc, r) => {
          acc[r.category] = (acc[r.category] || 0) + 1;
          return acc;
        }, {});
        const totalCount = reportsData.total || reportsData.reports.length;
        setDistribution(
          Object.entries(total).map(([category, count]) => ({
            category,
            count,
            percentage: totalCount ? Math.round((count / reportsData.reports.length) * 1000) / 10 : 0,
          }))
        );
        setRecentReports(reportsData.reports);
        setLoading(false);
      }
    );
  }, [name]);

  if (loading) return <Loader label={`Loading ${name}...`} />;

  if (!area) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-500">
        <p>No data found for "{name}".</p>
        <Link to="/explore-areas" className="text-brand-700 font-medium mt-3 inline-block">
          Back to Explore Areas
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/explore-areas" className="text-sm text-brand-700 font-medium">
        &larr; Back to Explore Areas
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mt-3 mb-1">{area.area}</h1>
      <p className="text-slate-500 mb-6">
        Population {area.population.toLocaleString()} &middot; Status: <strong>{area.status}</strong>
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Problem Score" value={area.problemScore} tone={area.problemScore > 60 ? "bad" : "warn"} />
        <StatCard label="Health Score" value={area.healthScore} tone="good" />
        <StatCard label="Total Reports" value={area.totalReports} />
        <StatCard label="Resolution Rate" value={`${area.resolutionRate}%`} tone="brand" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Problem Distribution (recent)</h2>
          <ProblemChart data={distribution} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-800 mb-2">Summary</h2>
          <p className="text-sm text-slate-500">
            Most common problem: <strong>{area.mostCommonProblem || "—"}</strong>
          </p>
          <p className="text-sm text-slate-500">
            Recent growth (30d vs prior 30d): <strong>{area.recentGrowthPercent}%</strong>
          </p>
          <p className="text-sm text-slate-500">
            Verified reports: <strong>{area.verifiedReports}</strong> of {area.totalReports}
          </p>
          <p className="text-sm text-slate-500">
            Resolved reports: <strong>{area.resolvedReports}</strong>
          </p>
        </div>
      </div>

      <h2 className="font-semibold text-slate-800 mb-3">Recent Reports in {area.area}</h2>
      {recentReports.length === 0 ? (
        <p className="text-sm text-slate-400">No reports yet in this area.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentReports.map((r) => (
            <ProblemCard key={r._id} report={r} />
          ))}
        </div>
      )}
    </div>
  );
}
