import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const STATUS_COLORS = {
  Excellent: "#128f51",
  Good: "#45cd82",
  Moderate: "#f59e0b",
  Poor: "#f97316",
  Critical: "#ef4444",
};

export default function AreaRanking({ areas, limit }) {
  if (!areas || areas.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-12">No area data yet.</p>;
  }

  const shown = limit ? areas.slice(0, limit) : areas;
  const chartData = shown.map((a) => ({ name: a.area, score: a.problemScore, status: a.status }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={Math.max(200, shown.length * 36)}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value, name, props) => [`${value} (${props.payload.status})`, "Problem Score"]} />
          <Bar dataKey="score" radius={[0, 6, 6, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={STATUS_COLORS[entry.status] || "#94a3b8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 space-y-1">
        {shown.map((a, i) => (
          <Link
            key={a.area}
            to={`/areas/${encodeURIComponent(a.area)}`}
            className="flex items-center justify-between text-sm px-3 py-2 rounded-lg hover:bg-slate-50"
          >
            <span className="text-slate-600">
              #{i + 1} {a.area}
            </span>
            <span className="flex items-center gap-2">
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{
                  color: STATUS_COLORS[a.status],
                  backgroundColor: `${STATUS_COLORS[a.status]}1a`,
                }}
              >
                {a.status}
              </span>
              <span className="text-slate-400 text-xs w-10 text-right">{a.problemScore}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
