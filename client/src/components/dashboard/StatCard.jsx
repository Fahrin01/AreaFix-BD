export default function StatCard({ label, value, sublabel, tone = "default" }) {
  const toneClasses = {
    default: "text-slate-800",
    good: "text-emerald-600",
    warn: "text-amber-600",
    bad: "text-red-600",
    brand: "text-brand-600",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="text-xs text-slate-400 uppercase tracking-wide">{label}</div>
      <div className={`text-2xl font-bold mt-1 ${toneClasses[tone] || toneClasses.default}`}>{value}</div>
      {sublabel && <div className="text-xs text-slate-400 mt-1">{sublabel}</div>}
    </div>
  );
}
