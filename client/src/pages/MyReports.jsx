import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import CategoryBadge from "../components/problems/CategoryBadge.jsx";
import SeverityBadge from "../components/problems/SeverityBadge.jsx";
import Modal from "../components/common/Modal.jsx";
import { getReports, deleteReport } from "../services/reportService.js";

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function load() {
    setLoading(true);
    const data = await getReports({ mine: "true", sort: "newest", limit: 50 });
    setReports(data.reports);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteReport(pendingDeleteId);
      setReports((rs) => rs.filter((r) => r._id !== pendingDeleteId));
      setPendingDeleteId(null);
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Could not delete report.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <Loader label="Loading your reports..." />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">My Reports</h1>
      <p className="text-slate-500 mb-6">Everything you've reported, and where it stands.</p>

      {reports.length === 0 ? (
        <EmptyState
          title="You haven't reported anything yet"
          message="Spotted a problem in your area? Report it and start tracking it here."
        />
      ) : (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <CategoryBadge category={r.category} />
                  <SeverityBadge severity={r.severity} />
                  <span className="text-xs font-semibold text-slate-500">{r.status}</span>
                </div>
                <Link to={`/reports/${r._id}`} className="font-medium text-slate-800 hover:text-brand-700">
                  {r.title}
                </Link>
                <p className="text-xs text-slate-400 mt-1">
                  {r.area} &middot; {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
              {r.status === "Reported" && (
                <button
                  onClick={() => {
                    setDeleteError("");
                    setPendingDeleteId(r._id);
                  }}
                  className="text-slate-400 hover:text-red-600 shrink-0"
                  title="Delete report"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!pendingDeleteId}
        onClose={() => setPendingDeleteId(null)}
        title="Delete this report?"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setPendingDeleteId(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Delete Report"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">This can't be undone.</p>
        {deleteError && <p className="text-sm text-red-600 mt-2">{deleteError}</p>}
      </Modal>
    </div>
  );
}
