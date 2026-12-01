import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
      <p className="text-slate-500 mt-1 mb-6">Here are your account details.</p>

      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">Email</div>
          <div className="font-medium text-slate-800 break-words">{user?.email}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">Your Area</div>
          <div className="font-medium text-slate-800 break-words">{user?.area}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">Your Role</div>
          <div className="font-medium text-slate-800 capitalize">{user?.role}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-slate-400">Community Points</div>
          <div className="font-medium text-slate-800">{user?.points ?? 0}</div>
        </div>
      </div>
    </div>
  );
}
