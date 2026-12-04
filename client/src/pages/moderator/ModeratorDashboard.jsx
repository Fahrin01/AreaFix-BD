import { useEffect, useState } from "react";
import { AlertTriangle, Check, X, Copy } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Modal from "../../components/common/Modal.jsx";
import CategoryBadge from "../../components/problems/CategoryBadge.jsx";
import SeverityBadge from "../../components/problems/SeverityBadge.jsx";
import {
  getModerationQueue,
  getDuplicateCandidates,
  verifyReport,
  rejectReport,
  mergeReport,
} from "../../services/moderationService.js";

export default function ModeratorDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  const [dupTarget, setDupTarget] = useState(null);
  const [dupCandidates, setDupCandidates] = useState([]);
  const [dupLoading, setDupLoading] = useState(false);

  async function load() {
    setLoading(true);
    const data = await getModerationQueue();
    setReports(data.reports);
    setTotal(data.total);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleVerify(id) {
    setActionError("");
    setBusyId(id);
    try {
      await verifyReport(id);
      setReports((rs) => rs.filter((r) => r._id !== id));
      setTotal((t) => t - 1);
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not verify report.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject() {
    if (!rejectReason.trim()) return;
    setActionError("");
    setBusyId(rejectTarget);
    try {
      await rejectReport(rejectTarget, rejectReason);
      setReports((rs) => rs.filter((r) => r._id !== rejectTarget));
      setTotal((t) => t - 1);
      setRejectTarget(null);
      setRejectReason("");
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not reject report.");
    } finally {
      setBusyId(null);
    }
  }

  async function openDuplicates(report) {
    setActionError("");
    setDupTarget(report);
    setDupLoading(true);
    try {
      const candidates = await getDuplicateCandidates(report._id);
      setDupCandidates(candidates);
    } finally {
      setDupLoading(false);
    }
  }

  async function handleMerge(targetId) {
    setActionError("");
    setBusyId(dupTarget._id);
    try {
      await mergeReport(dupTarget._id, targetId);
      setReports((rs) => rs.filter((r) => r._id !== dupTarget._id));
      setTotal((t) => t - 1);
      setDupTarget(null);
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not merge reports.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Loader label="Loading the moderation queue..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Moderation Queue</h1>
      <p className="text-slate-500 mb-6">{total} reports awaiting review, oldest first.</p>
      {actionError && !rejectTarget && !dupTarget && (
        <p className="text-sm text-red-600 mb-4">{actionError}</p>
      )}

      {reports.length === 0 ? (
        <EmptyState title="Queue is empty" message="No reports are currently awaiting moderation." />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <CategoryBadge category={r.category} />
                    <SeverityBadge severity={r.severity} />
                    {r.spamCheck?.flagged && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> Possible spam
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-800">{r.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{r.description}</p>
                  {r.spamCheck?.flagged && (
                    <ul className="text-xs text-amber-700 mt-2 list-disc list-inside">
                      {r.spamCheck.reasons.map((reason, i) => (
                        <li key={i}>{reason}</li>
                      ))}
                    </ul>
                  )}
                  <p className="text-xs text-slate-400 mt-2">
                    {r.area} &middot; reported by {r.userId?.name || "unknown"} &middot;{" "}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
                <button
                  onClick={() => handleVerify(r._id)}
                  disabled={busyId === r._id}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Check className="w-4 h-4" /> Verify
                </button>
                <button
                  onClick={() => {
                    setActionError("");
                    setRejectTarget(r._id);
                  }}
                  disabled={busyId === r._id}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60"
                >
                  <X className="w-4 h-4" /> Reject
                </button>
                <button
                  onClick={() => openDuplicates(r)}
                  disabled={busyId === r._id}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Copy className="w-4 h-4" /> Check Duplicates
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject modal */}
      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject this report"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setRejectTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">
              Cancel
            </button>
            <button
              onClick={handleReject}
              disabled={!rejectReason.trim() || busyId === rejectTarget}
              className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium disabled:opacity-60"
            >
              Reject Report
            </button>
          </div>
        }
      >
        <label className="block text-sm font-medium text-slate-700 mb-1">Reason (required)</label>
        <textarea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Spam, not a real civic issue, duplicate of another area..."
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        {actionError && <p className="text-sm text-red-600 mt-2">{actionError}</p>}
      </Modal>

      {/* Duplicate check modal */}
      <Modal open={!!dupTarget} onClose={() => setDupTarget(null)} title="Possible duplicate reports">
        {actionError && <p className="text-sm text-red-600 mb-3">{actionError}</p>}
        {dupLoading ? (
          <Loader label="Checking for duplicates..." />
        ) : dupCandidates.length === 0 ? (
          <p className="text-sm text-slate-500">
            No likely duplicates found nearby, in the same category, within the last 14 days.
          </p>
        ) : (
          <div className="space-y-3">
            {dupCandidates.map(({ report, distanceKm, similarity }) => (
              <div key={report._id} className="border border-slate-200 rounded-lg p-3">
                <h4 className="font-medium text-sm text-slate-800">{report.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{report.description}</p>
                <p className="text-xs text-slate-400 mt-2">
                  {distanceKm} km away &middot; {Math.round(similarity * 100)}% text match
                </p>
                <button
                  onClick={() => handleMerge(report._id)}
                  className="mt-2 text-xs font-semibold text-brand-700 hover:text-brand-800"
                >
                  Merge current report into this one
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
