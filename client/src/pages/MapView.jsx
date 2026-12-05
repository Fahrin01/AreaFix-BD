import { useEffect, useState, useCallback } from "react";
import { Layers, MapPin } from "lucide-react";
import Loader from "../components/common/Loader.jsx";
import ProblemMap from "../components/map/ProblemMap.jsx";
import { getReports } from "../services/reportService.js";
import { getCategories } from "../services/categoryService.js";
import { getAreas } from "../services/areaService.js";

const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Reported", "Verified", "Authority Notified", "Work Started", "Resolved", "Rejected"];

export default function MapView() {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("markers");

  const [filters, setFilters] = useState({
    category: "",
    severity: "",
    area: "",
    status: "",
    dateFrom: "",
    dateTo: "",
  });

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
    getAreas().then(setAreas).catch(() => setAreas([]));
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getReports({ ...filters, limit: 300, sort: "newest" });
      setReports(data.reports);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  function updateFilter(field, value) {
    setFilters((f) => ({ ...f, [field]: value }));
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
        <h1 className="text-2xl font-bold text-slate-900">Problem Map</h1>
        <div className="flex bg-slate-100 rounded-full p-1 text-sm">
          <button
            onClick={() => setMode("markers")}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 ${
              mode === "markers" ? "bg-white shadow text-slate-800" : "text-slate-500"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" /> Markers
          </button>
          <button
            onClick={() => setMode("heatmap")}
            className={`px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 ${
              mode === "heatmap" ? "bg-white shadow text-slate-800" : "text-slate-500"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Heatmap
          </button>
        </div>
      </div>
      <p className="text-slate-500 mb-6">{reports.length} problems plotted from real report coordinates.</p>

      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <select
          value={filters.category}
          onChange={(e) => updateFilter("category", e.target.value)}
          className="px-2 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>
        <select
          value={filters.severity}
          onChange={(e) => updateFilter("severity", e.target.value)}
          className="px-2 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All severities</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.area}
          onChange={(e) => updateFilter("area", e.target.value)}
          className="px-2 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All areas</option>
          {areas.map((a) => (
            <option key={a._id} value={a.name}>{a.name}</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => updateFilter("status", e.target.value)}
          className="px-2 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => updateFilter("dateFrom", e.target.value)}
          className="px-2 py-2 border border-slate-300 rounded-lg text-sm"
          title="From date"
        />
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => updateFilter("dateTo", e.target.value)}
          className="px-2 py-2 border border-slate-300 rounded-lg text-sm"
          title="To date"
        />
      </div>

      {loading ? (
        <Loader label="Loading map data..." />
      ) : (
        <ProblemMap reports={reports} mode={mode} />
      )}

      <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" /> Low</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Medium</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> High</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Critical</span>
      </div>
    </div>
  );
}
