import { useEffect, useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getUsers, updateUserRole } from "../../services/userService.js";

export default function ManageAuthorities() {
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [regularUsers, setRegularUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] = useState("moderator");

  async function load() {
    setLoading(true);
    const [mods, auths, users] = await Promise.all([
      getUsers("moderator"),
      getUsers("authority"),
      getUsers("user"),
    ]);
    setStaff([...mods, ...auths]);
    setRegularUsers(users);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePromote() {
    if (!selectedUserId) return;
    try {
      await updateUserRole(selectedUserId, selectedRole);
      showToast(`Promoted to ${selectedRole}.`);
      setSelectedUserId("");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not update role.", "error");
    }
  }

  async function handleDemote(id) {
    try {
      await updateUserRole(id, "user");
      showToast("Demoted to regular user.");
      setStaff((s) => s.filter((u) => u.id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || "Could not update role.", "error");
    }
  }

  if (loading) return <Loader label="Loading authorities..." />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Manage Authorities</h1>
      <p className="text-slate-500 mb-6">Moderator and authority accounts, and promoting new ones.</p>

      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Promote a user</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">Select a user...</option>
            {regularUsers.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
            ))}
          </select>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="moderator">Moderator</option>
            <option value="authority">Authority</option>
          </select>
          <button
            onClick={handlePromote}
            disabled={!selectedUserId}
            className="flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold disabled:opacity-60"
          >
            Promote <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <h2 className="text-sm font-semibold text-slate-700 mb-3">Current staff ({staff.length})</h2>
      <div className="space-y-2">
        {staff.map((u) => (
          <div key={u.id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-slate-800 truncate">{u.name}</div>
              <div className="text-xs text-slate-400 truncate">{u.email}</div>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 capitalize">
              {u.role}
            </span>
            <button onClick={() => handleDemote(u.id)} className="text-xs text-slate-400 hover:text-red-600">
              Demote
            </button>
          </div>
        ))}
        {staff.length === 0 && <p className="text-sm text-slate-400">No moderators or authorities yet.</p>}
      </div>
    </div>
  );
}
