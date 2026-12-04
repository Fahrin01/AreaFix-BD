export default function ResolutionChart({ overallRate, categoryRates }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="text-3xl font-bold text-brand-600">{overallRate}%</div>
        <div className="text-sm text-slate-500">overall resolution rate</div>
      </div>
      <div className="space-y-3">
        {categoryRates.map((c) => (
          <div key={c.category}>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>{c.category}</span>
              <span>
                {c.resolved}/{c.verified} &middot; {c.resolutionRate}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full"
                style={{ width: `${Math.min(100, c.resolutionRate)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
