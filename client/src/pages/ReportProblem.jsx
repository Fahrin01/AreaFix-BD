import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import ProblemForm from "../components/problems/ProblemForm.jsx";
import SeverityBadge from "../components/problems/SeverityBadge.jsx";
import CategoryBadge from "../components/problems/CategoryBadge.jsx";
import { createReport } from "../services/reportService.js";

export default function ReportProblem() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);

  async function handleSubmit(formData) {
    setSubmitting(true);
    setError("");
    try {
      const report = await createReport(formData);
      setCreated(report);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit your report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <CheckCircle2 className="w-12 h-12 text-brand-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900">Report submitted</h1>
        <p className="text-slate-500 mt-2">
          Thanks — your report has been recorded and is now in the moderation queue.
        </p>
        <div className="mt-6 text-left bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <CategoryBadge category={created.category} />
            <SeverityBadge severity={created.severity} />
          </div>
          <h3 className="font-semibold text-slate-800">{created.title}</h3>
          <p className="text-sm text-slate-500 mt-1">{created.description}</p>
          <p className="text-xs text-slate-400 mt-3">
            Area: {created.area} &middot; Status: {created.status}
          </p>
        </div>
        <button
          onClick={() => setCreated(null)}
          className="mt-6 text-brand-700 font-medium text-sm"
        >
          Report another problem
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Report a local problem</h1>
      <p className="text-slate-500 mb-6">
        Add as much detail as you can — a clear description and an accurate pin help
        moderators verify it faster.
      </p>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <ProblemForm onSubmit={handleSubmit} submitting={submitting} />
    </div>
  );
}
