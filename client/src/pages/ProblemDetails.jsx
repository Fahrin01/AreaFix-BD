import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MapPin, Clock, ArrowUp, MessageCircle, Pencil, Trash2, ShieldCheck, Copy, Send } from "lucide-react";
import Loader from "../components/common/Loader.jsx";
import Modal from "../components/common/Modal.jsx";
import CategoryBadge from "../components/problems/CategoryBadge.jsx";
import SeverityBadge from "../components/problems/SeverityBadge.jsx";
import StatusTimeline from "../components/problems/StatusTimeline.jsx";
import { getReportById, deleteReport, updateReport, confirmResolution } from "../services/reportService.js";
import { getCategories } from "../services/categoryService.js";
import { getAreas } from "../services/areaService.js";
import { upvoteReport, getComments, addComment, markSameProblem } from "../services/communityService.js";
import { useAuth } from "../context/AuthContext.jsx";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace("/api", "");

export default function ProblemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [actionError, setActionError] = useState("");
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState("");
  const [upvoting, setUpvoting] = useState(false);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [markingSame, setMarkingSame] = useState(false);
  const [hasMarkedSame, setHasMarkedSame] = useState(false);
  const [communityError, setCommunityError] = useState("");
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    setLoading(true);
    getReportById(id)
      .then((r) => {
        setReport(r);
        setEditForm({ title: r.title, description: r.description, category: r.category, severity: r.severity, area: r.area, location: r.location || "" });
      })
      .catch(() => setError("This report could not be found."))
      .finally(() => setLoading(false));
    getCategories().then(setCategories).catch(() => setCategories([]));
    getAreas().then(setAreas).catch(() => setAreas([]));
    getComments(id).then(setComments).catch(() => setComments([]));
  }, [id]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    setSaving(true);
    setEditError("");
    try {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
      const updated = await updateReport(id, fd);
      setReport(updated);
      setEditOpen(false);
    } catch (err) {
      setEditError(err.response?.data?.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setActionError("");
    try {
      await deleteReport(id);
      navigate("/reports", { replace: true });
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not delete this report.");
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  async function handleConfirmResolution() {
    setConfirming(true);
    setConfirmError("");
    try {
      const data = await confirmResolution(id);
      setReport(data.report);
    } catch (err) {
      setConfirmError(err.response?.data?.message || "Could not confirm resolution.");
    } finally {
      setConfirming(false);
    }
  }

  async function handleUpvote() {
    setUpvoting(true);
    setCommunityError("");
    try {
      const updated = await upvoteReport(id);
      setReport(updated);
      setHasUpvoted(true);
    } catch (err) {
      setCommunityError(err.response?.data?.message || "Could not upvote this report.");
    } finally {
      setUpvoting(false);
    }
  }

  async function handleSameProblem() {
    setMarkingSame(true);
    setCommunityError("");
    try {
      const updated = await markSameProblem(id);
      setReport(updated);
      setHasMarkedSame(true);
    } catch (err) {
      setCommunityError(err.response?.data?.message || "Could not mark this as the same problem.");
    } finally {
      setMarkingSame(false);
    }
  }

  async function handlePostComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPostingComment(true);
    try {
      const comment = await addComment(id, commentText.trim());
      setComments((cs) => [comment, ...cs]);
      setReport((r) => ({ ...r, comments: (r.comments || 0) + 1 }));
      setCommentText("");
    } catch (err) {
      setCommunityError(err.response?.data?.message || "Could not post your comment.");
    } finally {
      setPostingComment(false);
    }
  }

  if (loading) return <Loader label="Loading report..." />;
  if (error) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-500">
        <p>{error}</p>
        <Link to="/reports" className="text-brand-700 font-medium mt-3 inline-block">
          Back to all reports
        </Link>
      </div>
    );
  }

  const isOwner = user && report.userId?._id === user.id;
  const canEdit = isOwner && report.status === "Reported";

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/reports" className="text-sm text-brand-700 font-medium">
        &larr; Back to all reports
      </Link>

      <div className="mt-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {report.image && (
          <img src={`${API_ORIGIN}${report.image}`} alt={report.title} className="w-full h-64 object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <CategoryBadge category={report.category} />
            <SeverityBadge severity={report.severity} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">{report.title}</h1>
          <p className="text-slate-600 mt-2 whitespace-pre-wrap">{report.description}</p>

          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" /> {report.area}{report.location ? ` — ${report.location}` : ""}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" /> Reported {new Date(report.createdAt).toLocaleDateString()}
            </span>
            <button
              onClick={handleUpvote}
              disabled={!user || upvoting || hasUpvoted}
              className="flex items-center gap-1 disabled:opacity-60 hover:text-brand-700"
              title={user ? "Upvote this report" : "Log in to upvote"}
            >
              <ArrowUp className="w-4 h-4" /> {report.upvotes || 0} upvotes
            </button>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" /> {report.comments || 0} comments
            </span>
            <button
              onClick={handleSameProblem}
              disabled={!user || markingSame || hasMarkedSame}
              className="flex items-center gap-1 disabled:opacity-60 hover:text-brand-700"
              title={user ? "I see this problem too" : "Log in to confirm"}
            >
              <Copy className="w-4 h-4" /> {report.sameProblemCount || 0} same problem
            </button>
          </div>
          {communityError && <p className="text-sm text-red-600 mt-2">{communityError}</p>}

          <p className="text-xs text-slate-400 mt-2">
            Reported by {report.userId?.name || "a community member"}
          </p>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Status</h3>
            <StatusTimeline status={report.status} />
          </div>

          {report.status === "Resolved" && report.resolutionNote && (
            <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-emerald-800">Resolution note</h4>
              <p className="text-sm text-emerald-700 mt-1">{report.resolutionNote}</p>
              {report.resolutionPhoto && (
                <img
                  src={`${API_ORIGIN}${report.resolutionPhoto}`}
                  alt="Resolution"
                  className="mt-3 h-40 rounded-lg object-cover"
                />
              )}
            </div>
          )}

          {report.status === "Resolved" && user && (
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleConfirmResolution}
                disabled={confirming || report.confirmedBy?.includes(user.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 text-emerald-700 text-sm font-medium hover:bg-emerald-50 disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                {report.confirmedBy?.includes(user.id) ? "You confirmed this" : "Confirm this is resolved"}
              </button>
              <span className="text-xs text-slate-400">
                {report.confirmedBy?.length || 0} confirmation{(report.confirmedBy?.length || 0) === 1 ? "" : "s"}
              </span>
            </div>
          )}
          {confirmError && <p className="text-sm text-red-600 mt-2">{confirmError}</p>}

          {isOwner && (
            <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
              {canEdit ? (
                <span className="text-xs text-slate-400">
                  You can edit or delete this report while it's still awaiting moderation.
                </span>
              ) : (
                <span className="text-xs text-slate-400">
                  This report is already being processed and can no longer be edited or deleted.
                </span>
              )}
              {canEdit && (
                <>
                  <button
                    onClick={() => setEditOpen(true)}
                    className="ml-auto flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-brand-700"
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => setConfirmOpen(true)}
                    className="flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </>
              )}
            </div>
          )}
          {actionError && <p className="text-sm text-red-600 mt-2">{actionError}</p>}

          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Comments ({comments.length})
            </h3>

            {user ? (
              <form onSubmit={handlePostComment} className="flex items-start gap-2 mb-4">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <button
                  type="submit"
                  disabled={postingComment || !commentText.trim()}
                  className="p-2 rounded-lg bg-brand-600 text-white disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400 mb-4">Log in to leave a comment.</p>
            )}

            {comments.length === 0 ? (
              <p className="text-sm text-slate-400">No comments yet.</p>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div key={c._id} className="text-sm">
                    <span className="font-medium text-slate-700">{c.userId?.name || "Community member"}</span>{" "}
                    <span className="text-xs text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                    <p className="text-slate-600 mt-0.5">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Delete this report?"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setConfirmOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">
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
        <p className="text-sm text-slate-600">
          This can't be undone. The report and its image (if any) will be permanently removed.
        </p>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit report">
        {editForm && (
          <form onSubmit={handleSaveEdit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Title</label>
              <input
                value={editForm.title}
                onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
                <select
                  value={editForm.category}
                  onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Severity</label>
                <select
                  value={editForm.severity}
                  onChange={(e) => setEditForm((f) => ({ ...f, severity: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  {["Low", "Medium", "High", "Critical"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Area</label>
                <select
                  value={editForm.area}
                  onChange={(e) => setEditForm((f) => ({ ...f, area: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  {areas.map((a) => (
                    <option key={a._id} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Location note</label>
                <input
                  value={editForm.location}
                  onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>
            {editError && <p className="text-sm text-red-600">{editError}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
