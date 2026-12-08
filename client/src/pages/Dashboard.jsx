import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/common/Loader.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import ProblemChart from "../components/dashboard/ProblemChart.jsx";
import AreaRanking from "../components/dashboard/AreaRanking.jsx";
import MyAreaProblems from "../components/dashboard/MyAreaProblems.jsx";
import ProblemCard from "../components/problems/ProblemCard.jsx";
import { getOverview, getProblemDistribution, getAreaScores } from "../services/analyticsService.js";
import { getReports } from "../services/reportService.js";

export default function Dashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [distribution, setDistribution] = useState([]);
  const [areaScores, setAreaScores] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getOverview(),
      getProblemDistribution(),
      getAreaScores(),
      getReports({ sort: "newest", limit: 3 }),
    ]).then(([o, d, a, r]) => {
      setOverview(o);
      setDistribution(d);
      setAreaScores(a);
      setRecent(r.reports);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader label="Loading your dashboard..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
      <p className="text-slate-500 mt-1 mb-6">
        Here's the current state of civic problems across Dhaka.
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Problems" value={overview.totalProblems} />
        <StatCard label="Resolved" value={overview.resolvedProblems} tone="good" />
        <StatCard label="Resolution Rate" value={`${overview.resolutionRate}%`} tone="brand" />
        <StatCard label="Most Common Problem" value={overview.mostCommonProblem || "—"} />
      </div>

      {user?.role === "user" && <MyAreaProblems userArea={user.area} />}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Problem Distribution</h2>
          <ProblemChart data={distribution} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-800 mb-2">Area Ranking (Top 5)</h2>
          <AreaRanking areas={areaScores} limit={5} />
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-800">Recent Reports</h2>
        <Link to="/reports" className="text-sm text-brand-700 font-medium">View all &rarr;</Link>
      </div>
      {recent.length === 0 ? (
        <p className="text-sm text-slate-400">No reports yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recent.map((r) => (
            <ProblemCard key={r._id} report={r} />
          ))}
        </div>
      )}

      <div className="mt-10 pt-6 border-t border-slate-100 grid sm:grid-cols-2 gap-4 text-sm">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">Your Role</div>
          <div className="font-medium text-slate-800 capitalize">{user?.role}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">Community Points</div>
          <div className="font-medium text-slate-800">{user?.points ?? 0}</div>
        </div>
      </div>
    </div>
  );
}
