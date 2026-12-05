import { Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";

const SEVERITY_COLORS = {
  Low: "#94a3b8",
  Medium: "#f59e0b",
  High: "#f97316",
  Critical: "#ef4444",
};

function markerIcon(color) {
  return L.divIcon({
    className: "areafix-marker",
    html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  });
}

export default function ProblemMarker({ report }) {
  return (
    <Marker
      position={[report.latitude, report.longitude]}
      icon={markerIcon(SEVERITY_COLORS[report.severity] || "#94a3b8")}
    >
      <Popup>
        <div className="text-sm min-w-[160px]">
          <div className="font-semibold text-slate-800">{report.title}</div>
          <div className="text-xs text-slate-500 mt-1">
            {report.category} &middot; {report.severity}
          </div>
          <div className="text-xs text-slate-500">
            {report.area} &middot; {report.status}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {report.upvotes || 0} upvotes &middot; {report.sameProblemCount || 0} same-problem reports
          </div>
          <Link to={`/reports/${report._id}`} className="text-xs font-semibold text-brand-700 mt-2 inline-block">
            View Details &rarr;
          </Link>
        </div>
      </Popup>
    </Marker>
  );
}
