import { useEffect, useState } from "react";
import { ArrowRight, ImagePlus, CheckCircle2 } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import Modal from "../../components/common/Modal.jsx";
import CategoryBadge from "../../components/problems/CategoryBadge.jsx";
import SeverityBadge from "../../components/problems/SeverityBadge.jsx";
import { getAuthorityQueue, getResolutionStats, advanceStatus } from "../../services/authorityService.js";

const STAGES = [
  { key: "Verified", label: "New Verified", nextLabel: "Notify Authority" },
  { key: "Authority Notified", label: "Authority Notified", nextLabel: "Start Work" },
  { key: "Work Started", label: "Work Started", nextLabel: "Mark Resolved" },
  { key: "Resolved", label: "Resolved", nextLabel: null },
];

export default function AuthorityDashboard() {
  const [grouped, setGrouped] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [advanceTarget, setAdvanceTarget] = useState(null); // { report, stage }
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [advanceError, setAdvanceError] = useState("");

  async function load() {
    setLoading(true);
    const [g, s] = await Promise.all([getAuthorityQueue(), getResolutionStats()]);
    setGrouped(g);
    setStats(s);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdvance(report, stage) {
    setAdvanceTarget({ report, stage });
    setNote("");
    setPhoto(null);
    setAdvanceError("");
  }

  async function handleAdvance() {
    setSaving(true);
    setAdvanceError("");
    try {
      await advanceStatus(advanceTarget.report._id, { note, resolutionPhoto: photo });
      setAdvanceTarget(null);
      await load();
    } catch (err) {
      setAdvanceError(err.response?.data?.message || "Could not update status.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !grouped || !stats) return <Loader label="Loading authority dashboard..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Authority Dashboard</h1>
      <p className="text-slate-500 mb-6">Track and update verified problems through to resolution.</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase">Verified Total</div>
          <div className="text-2xl font-bold text-slate-800">{stats.totalVerified}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 uppercase">Resolved</div>
          <div className="text-2xl font-bold text-emerald-600">{stats.resolved}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-slate-400 uppercase">Resolution Rate</div>
          <div className="text-2xl font-bold text-brand-600">{stats.resolutionRate}%</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAGES.map((stage) => (
          <div key={stage.key}>
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center justify-between">
              {stage.label}
              <span className="text-xs font-normal text-slate-400">
                {grouped[stage.key]?.length || 0}
              </span>
            </h2>
            <div className="space-y-3">
              {(grouped[stage.key] || []).map((r) => (
                <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                    <CategoryBadge category={r.category} />
                    <SeverityBadge severity={r.severity} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-800 line-clamp-2">{r.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{r.area}</p>
                  {stage.nextLabel && (
                    <button
                      onClick={() => openAdvance(r, stage)}
                      className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                    >
                      {stage.nextLabel} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {stage.key === "Resolved" && (
                    <span className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  )}
                </div>
              ))}
              {(grouped[stage.key] || []).length === 0 && (
                <p className="text-xs text-slate-400">Nothing here.</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!advanceTarget}
        onClose={() => setAdvanceTarget(null)}
        title={advanceTarget ? `${advanceTarget.stage.nextLabel}: ${advanceTarget.report.title}` : ""}
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setAdvanceTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">
              Cancel
            </button>
            <button
              onClick={handleAdvance}
              disabled={saving}
              className="px-4 py-2 text-sm rounded-lg bg-brand-600 text-white font-medium disabled:opacity-60"
            >
              {saving ? "Saving..." : "Confirm"}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Note {advanceTarget?.stage.key === "Work Started" ? "(what's being done)" : "(optional)"}
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              placeholder="e.g. Crew dispatched, drain cleared, road resurfaced..."
            />
          </div>
          {advanceTarget?.stage.key === "Work Started" && (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Resolution photo (optional)</label>
              <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded-lg cursor-pointer text-sm text-slate-500 hover:border-brand-400 w-fit">
                <ImagePlus className="w-4 h-4" />
                {photo ? photo.name : "Upload proof of resolution"}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          )}
          {advanceError && <p className="text-sm text-red-600">{advanceError}</p>}
        </div>
      </Modal>
    </div>
  );
}
