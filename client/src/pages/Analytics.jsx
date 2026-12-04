import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import Loader from "../components/common/Loader.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import ProblemChart from "../components/dashboard/ProblemChart.jsx";
import AreaRanking from "../components/dashboard/AreaRanking.jsx";
import TrendChart from "../components/dashboard/TrendChart.jsx";
import ResolutionChart from "../components/dashboard/ResolutionChart.jsx";
import {
  getOverview,
  getProblemDistribution,
  getAreaScores,
  getTrends,
  getResolutionBreakdown,
} from "../services/analyticsService.js";

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [distribution, setDistribution] = useState([]);
  const [areaScores, setAreaScores] = useState([]);
  const [trends, setTrends] = useState(null);
  const [resolution, setResolution] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getOverview(),
      getProblemDistribution(),
      getAreaScores(),
      getTrends(10),
      getResolutionBreakdown(),
    ]).then(([o, d, a, t, r]) => {
      setOverview(o);
      setDistribution(d);
      setAreaScores(a);
      setTrends(t);
      setResolution(r);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader label="Crunching the numbers..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Analytics</h1>
      <p className="text-slate-500 mb-6">
        Every number below is computed live from actual reports — nothing here is hardcoded.
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Problems" value={overview.totalProblems} />
        <StatCard label="Verified" value={overview.verifiedProblems} tone="brand" />
        <StatCard label="Resolved" value={overview.resolvedProblems} tone="good" />
        <StatCard label="Resolution Rate" value={`${overview.resolutionRate}%`} tone="good" />
      </div>

      {overview.worstArea && overview.healthiestArea && (
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-400 uppercase">Needs the most attention</div>
            <div className="text-lg font-bold text-red-600 mt-1">{overview.worstArea.area}</div>
            <div className="text-xs text-slate-400">Problem score {overview.worstArea.problemScore} &middot; {overview.worstArea.status}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-400 uppercase">Healthiest area</div>
            <div className="text-lg font-bold text-emerald-600 mt-1">{overview.healthiestArea.area}</div>
            <div className="text-xs text-slate-400">Health score {overview.healthiestArea.healthScore}</div>
          </div>
        </div>
      )}

      {trends?.trending && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800">
            <strong>{trends.trending.category}</strong> reports are up{" "}
            <strong>{trends.trending.growthPercent}%</strong> this week ({trends.trending.recentCount} vs{" "}
            {trends.trending.previousCount} last week).
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Problem Category Distribution</h2>
          <ProblemChart data={distribution} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Area Ranking (Top 10)</h2>
          <AreaRanking areas={areaScores} limit={10} />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Problem & Resolution Trend (last 10 weeks)</h2>
          <TrendChart data={trends.weeklySeries} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Resolution Rate by Category</h2>
          <ResolutionChart overallRate={resolution.overallRate} categoryRates={resolution.categoryRates} />
        </div>
      </div>
    </div>
  );
}
