import { useEffect, useState } from "react";
import { Award, Star, Flame, ShieldCheck, HeartHandshake } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/common/Loader.jsx";
import { getReports } from "../services/reportService.js";
import api from "../services/api.js";

const BADGE_INFO = {
  "First Reporter": { icon: Star, description: "Submitted your first report." },
  "Problem Hunter": { icon: Flame, description: "Submitted 5 or more reports." },
  "Verified Reporter": { icon: ShieldCheck, description: "Had 3 or more reports verified." },
  "Community Helper": { icon: HeartHandshake, description: "Posted 5 or more comments." },
  "Solution Supporter": { icon: Award, description: "Confirmed 3 or more resolved reports." },
};

export default function Profile() {
  const { user, setUser } = useAuth();
  const [reportCount, setReportCount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me").then((res) => setUser(res.data.user)).catch(() => {});
    getReports({ mine: "true", limit: 1 })
      .then((data) => setReportCount(data.total))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">My Profile</h1>
      <p className="text-slate-500 mb-6">Your account, community points, and earned badges.</p>

      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs uppercase text-slate-400">Name</div>
            <div className="font-medium text-slate-800">{user.name}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-slate-400">Email</div>
            <div className="font-medium text-slate-800">{user.email}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-slate-400">Area</div>
            <div className="font-medium text-slate-800">{user.area}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-slate-400">Role</div>
            <div className="font-medium text-slate-800 capitalize">{user.role}</div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 text-center">
          <div className="text-3xl font-bold text-brand-600">{user.points || 0}</div>
          <div className="text-xs text-slate-400 uppercase mt-1">Community Points</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 text-center">
          {loading ? (
            <Loader label="" />
          ) : (
            <>
              <div className="text-3xl font-bold text-slate-800">{reportCount ?? 0}</div>
              <div className="text-xs text-slate-400 uppercase mt-1">Reports Submitted</div>
            </>
          )}
        </div>
      </div>

      <h2 className="font-semibold text-slate-800 mb-3">Badges</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {Object.entries(BADGE_INFO).map(([name, info]) => {
          const earned = user.badges?.includes(name);
          const Icon = info.icon;
          return (
            <div
              key={name}
              className={`flex items-start gap-3 rounded-xl p-4 border ${
                earned ? "bg-brand-50 border-brand-200" : "bg-slate-50 border-slate-200 opacity-60"
              }`}
            >
              <Icon className={`w-6 h-6 shrink-0 ${earned ? "text-brand-600" : "text-slate-400"}`} />
              <div>
                <div className={`text-sm font-semibold ${earned ? "text-slate-800" : "text-slate-500"}`}>
                  {name}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{info.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
