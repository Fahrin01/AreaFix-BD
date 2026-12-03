import { Check, X } from "lucide-react";

const PIPELINE = ["Reported", "Verified", "Authority Notified", "Work Started", "Resolved"];

export default function StatusTimeline({ status }) {
  if (status === "Rejected") {
    return (
      <div className="flex items-center gap-2 text-red-600 font-medium text-sm">
        <X className="w-4 h-4" /> This report was rejected during moderation.
      </div>
    );
  }

  const currentIndex = PIPELINE.indexOf(status);

  return (
    <ol className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-0">
      {PIPELINE.map((step, i) => {
        const done = i <= currentIndex;
        const isLast = i === PIPELINE.length - 1;
        return (
          <li key={step} className="flex sm:flex-1 items-center">
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  done ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span className={`text-xs font-medium ${done ? "text-slate-800" : "text-slate-400"}`}>
                {step}
              </span>
            </div>
            {!isLast && (
              <div className={`hidden sm:block h-0.5 flex-1 mx-2 ${i < currentIndex ? "bg-brand-600" : "bg-slate-200"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
