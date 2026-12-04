import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = [
  "#128f51", "#45cd82", "#1fb266", "#7ee3a8", "#0e7c48",
  "#f59e0b", "#ef4444", "#6366f1", "#0ea5e9", "#a855f7", "#64748b",
];

export default function ProblemChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-12">No report data yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="category"
          cx="50%"
          cy="50%"
          outerRadius={90}
          label={({ category, percentage }) => `${category} ${percentage}%`}
        >
          {data.map((entry, i) => (
            <Cell key={entry.category} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value, name, props) => [`${value} reports (${props.payload.percentage}%)`, props.payload.category]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
