import { useEffect, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import Loader from "../components/common/Loader.jsx";
import { getAreas } from "../services/areaService.js";
import { compareAreas } from "../services/analyticsService.js";

const METRICS = [
  { key: "problemScore", label: "Problem Score", lowerIsBetter: true },
  { key: "healthScore", label: "Health Score", lowerIsBetter: false },
  { key: "totalReports", label: "Total Reports", lowerIsBetter: true },
  { key: "resolutionRate", label: "Resolution Rate (%)", lowerIsBetter: false },
  { key: "recentGrowthPercent", label: "Recent Growth (%)", lowerIsBetter: true },
];

export default function CompareAreas() {
  const [areaList, setAreaList] = useState([]);
  const [areaA, setAreaA] = useState("");
  const [areaB, setAreaB] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAreas().then((areas) => {
      setAreaList(areas);
      if (areas.length >= 2) {
        setAreaA(areas[0].name);
        setAreaB(areas[1].name);
      }
    });
  }, []);

  useEffect(() => {
    if (!areaA || !areaB || areaA === areaB) {
      setResult(null);
      return;
    }
    setLoading(true);
    compareAreas(areaA, areaB)
      .then(setResult)
      .catch(() => setResult(null))
      .finally(() => setLoading(false));
  }, [areaA, areaB]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Compare Areas</h1>
      <p className="text-slate-500 mb-6">See how two areas stack up, side by side.</p>

      <div className="flex items-center gap-3 mb-8">
        <select
          value={areaA}
          onChange={(e) => setAreaA(e.target.value)}
          className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm"
        >
          {areaList.map((a) => (
            <option key={a._id} value={a.name}>{a.name}</option>
          ))}
        </select>
        <ArrowLeftRight className="w-5 h-5 text-slate-400 shrink-0" />
        <select
          value={areaB}
          onChange={(e) => setAreaB(e.target.value)}
          className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm"
        >
          {areaList.map((a) => (
            <option key={a._id} value={a.name}>{a.name}</option>
          ))}
        </select>
      </div>

      {areaA === areaB ? (
        <p className="text-sm text-slate-400 text-center">Pick two different areas to compare.</p>
      ) : loading ? (
        <Loader label="Comparing..." />
      ) : result ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-3 text-sm font-semibold text-slate-700 bg-slate-50 px-4 py-3">
            <span>{result.a.area}</span>
            <span className="text-center text-slate-400 font-normal">Metric</span>
            <span className="text-right">{result.b.area}</span>
          </div>
          {METRICS.map((m) => {
            const aVal = result.a[m.key];
            const bVal = result.b[m.key];
            const aBetter = m.lowerIsBetter ? aVal < bVal : aVal > bVal;
            const bBetter = m.lowerIsBetter ? bVal < aVal : bVal > aVal;
            return (
              <div key={m.key} className="grid grid-cols-3 items-center px-4 py-3 border-t border-slate-100 text-sm">
                <span className={aBetter ? "font-bold text-brand-700" : "text-slate-600"}>{aVal}</span>
                <span className="text-center text-xs text-slate-400">{m.label}</span>
                <span className={`text-right ${bBetter ? "font-bold text-brand-700" : "text-slate-600"}`}>{bVal}</span>
              </div>
            );
          })}
          <div className="grid grid-cols-3 items-center px-4 py-3 border-t border-slate-100 text-sm">
            <span className="text-slate-600">{result.a.mostCommonProblem || "—"}</span>
            <span className="text-center text-xs text-slate-400">Most Common Problem</span>
            <span className="text-right text-slate-600">{result.b.mostCommonProblem || "—"}</span>
          </div>
          <div className="grid grid-cols-3 items-center px-4 py-3 border-t border-slate-100 text-sm">
            <span className="text-slate-600">{result.a.status}</span>
            <span className="text-center text-xs text-slate-400">Overall Status</span>
            <span className="text-right text-slate-600">{result.b.status}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
