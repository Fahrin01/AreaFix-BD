import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../components/common/Loader.jsx";
import { getAreaScores } from "../services/analyticsService.js";

const STATUS_COLORS = {
  Excellent: "text-emerald-700 bg-emerald-100",
  Good: "text-brand-700 bg-brand-100",
  Moderate: "text-amber-700 bg-amber-100",
  Poor: "text-orange-700 bg-orange-100",
  Critical: "text-red-700 bg-red-100",
};

export default function ExploreAreas() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  function loadAreas() {
    setLoading(true);
    setError(false);
    getAreaScores()
      .then(setAreas)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadAreas();
  }, []);

  if (loading) return <Loader label="Loading areas..." />;

  if (error) {
    return (
      <div role="alert" className="max-w-lg mx-auto px-4 py-16 text-center text-slate-500">
        <p>Couldn't load areas. Please make sure the server is running and try again.</p>
        <button type="button" onClick={loadAreas} className="text-brand-700 font-medium mt-3">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Explore Areas</h1>
      <p className="text-slate-500 mb-6">
        Every area's problem score is computed from real report frequency, severity, unresolved
        duration, verification rate, and recent growth — ranked worst to best.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        {areas.map((a, i) => (
          <Link
            key={a.area}
            to={`/areas/${encodeURIComponent(a.area)}`}
            className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-slate-800">
                #{i + 1} {a.area}
              </h3>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[a.status]}`}>
                {a.status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
              <div>Problem Score: <span className="font-semibold text-slate-700">{a.problemScore}</span></div>
              <div>Health Score: <span className="font-semibold text-slate-700">{a.healthScore}</span></div>
              <div>Total Reports: <span className="font-semibold text-slate-700">{a.totalReports}</span></div>
              <div>Resolution Rate: <span className="font-semibold text-slate-700">{a.resolutionRate}%</span></div>
            </div>
            {a.mostCommonProblem && (
              <p className="text-xs text-slate-400 mt-2">Most common: {a.mostCommonProblem}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
