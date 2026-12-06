import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ClipboardList, ShieldCheck, Send } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import { getReports } from "../../services/reportService.js";

const STATUSES = ["Reported", "Verified", "Authority Notified", "Work Started", "Resolved", "Rejected"];

export default function ManageReports() {
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all(STATUSES.map((status) => getReports({ status, limit: 1 }))).then((results) => {
      const map = {};
      STATUSES.forEach((status, i) => {
        map[status] = results[i].total;
      });
      setCounts(map);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader label="Loading report overview..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Manage Reports</h1>
      <p className="text-slate-500 mb-6">
        System-wide report status breakdown. As an admin you already have full access to the
        Moderation Queue and Authority Dashboard below — this page is a quick overview, not a
        separate report editor.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        {STATUSES.map((status) => (
          <StatCard key={status} label={status} value={counts[status]} />
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          to="/reports"
          className="flex items-start gap-3 bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
        >
          <ClipboardList className="w-6 h-6 text-brand-600 shrink-0" />
          <div>
            <div className="font-semibold text-slate-800">All Reports</div>
            <div className="text-sm text-slate-500 mt-0.5">Search, filter, and browse every report.</div>
          </div>
        </Link>
        <Link
          to="/moderator"
          className="flex items-start gap-3 bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
        >
          <ShieldCheck className="w-6 h-6 text-brand-600 shrink-0" />
          <div>
            <div className="font-semibold text-slate-800">Moderation Queue</div>
            <div className="text-sm text-slate-500 mt-0.5">Verify, reject, or merge pending reports.</div>
          </div>
        </Link>
        <Link
          to="/authority"
          className="flex items-start gap-3 bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
        >
          <Send className="w-6 h-6 text-brand-600 shrink-0" />
          <div>
            <div className="font-semibold text-slate-800">Authority Dashboard</div>
            <div className="text-sm text-slate-500 mt-0.5">Advance verified reports to resolution.</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
