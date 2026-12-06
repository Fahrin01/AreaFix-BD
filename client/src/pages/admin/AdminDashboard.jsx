import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, MapPin, Tag, ShieldCheck, ClipboardList } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import { getOverview } from "../../services/analyticsService.js";
import { getUsers } from "../../services/userService.js";

const LINKS = [
  { to: "/admin/users", label: "Manage Users", icon: Users, desc: "View, promote, or remove accounts." },
  { to: "/admin/authorities", label: "Manage Authorities", icon: ShieldCheck, desc: "Moderator & authority accounts." },
  { to: "/admin/areas", label: "Manage Areas", icon: MapPin, desc: "Add, edit, or remove areas." },
  { to: "/admin/categories", label: "Manage Categories", icon: Tag, desc: "Add, edit, or remove problem categories." },
  { to: "/admin/reports", label: "Manage Reports", icon: ClipboardList, desc: "System-wide report overview." },
];

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [userCount, setUserCount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getOverview(), getUsers()]).then(([o, users]) => {
      setOverview(o);
      setUserCount(users.length);
      setLoading(false);
    });
  }, []);

  if (loading) return <Loader label="Loading admin dashboard..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Admin Dashboard</h1>
      <p className="text-slate-500 mb-6">System-wide overview and management tools.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Users" value={userCount} />
        <StatCard label="Total Reports" value={overview.totalProblems} />
        <StatCard label="Resolved" value={overview.resolvedProblems} tone="good" />
        <StatCard label="Resolution Rate" value={`${overview.resolutionRate}%`} tone="brand" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="flex items-start gap-3 bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
          >
            <l.icon className="w-6 h-6 text-brand-600 shrink-0" />
            <div>
              <div className="font-semibold text-slate-800">{l.label}</div>
              <div className="text-sm text-slate-500 mt-0.5">{l.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
