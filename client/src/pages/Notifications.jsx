import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, XCircle, Send, Wrench, CheckCircle2, MessageCircle, ArrowUp, Copy, Bell,
} from "lucide-react";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import { getNotifications, markAsRead, markAllAsRead } from "../services/notificationService.js";

const TYPE_INFO = {
  report_verified: { icon: ShieldCheck, color: "text-emerald-600" },
  report_rejected: { icon: XCircle, color: "text-red-600" },
  authority_notified: { icon: Send, color: "text-indigo-600" },
  work_started: { icon: Wrench, color: "text-amber-600" },
  report_resolved: { icon: CheckCircle2, color: "text-emerald-600" },
  new_comment: { icon: MessageCircle, color: "text-slate-600" },
  new_upvote: { icon: ArrowUp, color: "text-brand-600" },
  duplicate_detected: { icon: Copy, color: "text-slate-500" },
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getNotifications();
    setNotifications(data.notifications);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleMarkRead(id) {
    await markAsRead(id);
    setNotifications((ns) => ns.map((n) => (n._id === id ? { ...n, read: true } : n)));
  }

  async function handleMarkAllRead() {
    await markAllAsRead();
    setNotifications((ns) => ns.map((n) => ({ ...n, read: true })));
  }

  if (loading) return <Loader label="Loading notifications..." />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button onClick={handleMarkAllRead} className="text-sm text-brand-700 font-medium">
            Mark all as read
          </button>
        )}
      </div>
      <p className="text-slate-500 mb-6">Updates on your reports and community activity.</p>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" message="You'll see updates here when your reports get verified, resolved, commented on, or upvoted." />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const info = TYPE_INFO[n.type] || { icon: Bell, color: "text-slate-500" };
            const Icon = info.icon;
            return (
              <div
                key={n._id}
                className={`flex items-start gap-3 p-4 rounded-xl border ${
                  n.read ? "bg-white border-slate-200" : "bg-brand-50 border-brand-200"
                }`}
              >
                <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${info.color}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${n.read ? "text-slate-600" : "text-slate-800 font-medium"}`}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-400">{timeAgo(n.createdAt)}</span>
                    {n.relatedReport && (
                      <Link to={`/reports/${n.relatedReport}`} className="text-xs text-brand-700 font-medium">
                        View report
                      </Link>
                    )}
                    {!n.read && (
                      <button
                        onClick={() => handleMarkRead(n._id)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
