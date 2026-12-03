import { Link } from "react-router-dom";
import { MapPin, ArrowUp, MessageCircle, Clock } from "lucide-react";
import CategoryBadge from "./CategoryBadge.jsx";
import SeverityBadge from "./SeverityBadge.jsx";

const STATUS_STYLES = {
  Reported: "bg-slate-100 text-slate-600",
  Verified: "bg-blue-100 text-blue-700",
  "Authority Notified": "bg-indigo-100 text-indigo-700",
  "Work Started": "bg-amber-100 text-amber-700",
  Resolved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

export default function ProblemCard({ report }) {
  return (
    <Link
      to={`/reports/${report._id}`}
      className="block bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
    >
      {report.image && (
        <img
          src={`${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${report.image}`}
          alt={report.title}
          className="h-40 w-full object-cover"
        />
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <CategoryBadge category={report.category} />
          <SeverityBadge severity={report.severity} />
          <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[report.status] || "bg-slate-100 text-slate-600"}`}>
            {report.status}
          </span>
        </div>
        <h3 className="font-semibold text-slate-800 line-clamp-1">{report.title}</h3>
        <p className="text-sm text-slate-500 mt-1 line-clamp-2">{report.description}</p>
        <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> {report.area}
          </span>
          <span className="flex items-center gap-1">
            <ArrowUp className="w-3.5 h-3.5" /> {report.upvotes || 0}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5" /> {report.comments || 0}
          </span>
          <span className="flex items-center gap-1 ml-auto">
            <Clock className="w-3.5 h-3.5" /> {timeAgo(report.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
