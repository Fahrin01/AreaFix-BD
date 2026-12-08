import { useEffect, useState, useCallback } from "react";
import { Search } from "lucide-react";
import ProblemCard from "../components/problems/ProblemCard.jsx";
import { SkeletonGrid } from "../components/common/Skeleton.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import { getReports } from "../services/reportService.js";
import { getCategories } from "../services/categoryService.js";
import { getAreas } from "../services/areaService.js";

const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Reported", "Verified", "Authority Notified", "Work Started", "Resolved", "Rejected"];
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "most_upvoted", label: "Most upvoted" },
  { value: "most_severe", label: "Most severe" },
];

export default function AllReports() {
  const [reports, setReports] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: "",
    category: "",
    severity: "",
    area: "",
    status: "",
    sort: "newest",
    page: 1,
  });

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
    getAreas().then(setAreas).catch(() => setAreas([]));
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getReports({ ...filters, limit: 12 });
      setReports(data.reports);
      setMeta({ total: data.total, page: data.page, totalPages: data.totalPages });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  function updateFilter(field, value) {
    setFilters((f) => ({ ...f, [field]: value, page: 1 }));
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">All Reports</h1>
      <p className="text-slate-500 mb-6">{meta.total} problems reported across Dhaka.</p>

      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="Search title or description..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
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
          <select
            value={filters.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className="px-2 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonGrid count={9} />
      ) : reports.length === 0 ? (
        <EmptyState title="No reports match your filters" message="Try clearing a filter or searching a different term." />
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((r) => (
              <ProblemCard key={r._id} report={r} />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                disabled={meta.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-slate-500">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                disabled={meta.page >= meta.totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
