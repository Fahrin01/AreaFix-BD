import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import Modal from "../../components/common/Modal.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../../services/categoryService.js";

const EMPTY_FORM = { name: "", description: "" };

export default function ManageCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  async function load() {
    setLoading(true);
    setCategories(await getCategories());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditingId(cat._id);
    setForm({ name: cat.name, description: cat.description || "" });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, form);
        showToast("Category updated.");
      } else {
        await createCategory(form);
        showToast("Category created.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not save category.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await deleteCategory(pendingDelete);
      setCategories((cs) => cs.filter((c) => c._id !== pendingDelete));
      showToast("Category deleted.");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete category.", "error");
    } finally {
      setPendingDelete(null);
    }
  }

  if (loading) return <Loader label="Loading categories..." />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-slate-900">Manage Categories</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>
      <p className="text-slate-500 mb-6">{categories.length} categories.</p>

      <div className="space-y-2">
        {categories.map((c) => (
          <div key={c._id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex-1 min-w-0">
              <div className="font-medium text-slate-800">{c.name}</div>
              {c.description && <div className="text-xs text-slate-400">{c.description}</div>}
            </div>
            <button onClick={() => openEdit(c)} className="text-slate-400 hover:text-brand-700">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => setPendingDelete(c._id)} className="text-slate-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit category" : "Add category"}>
        <form onSubmit={handleSave} className="space-y-3">
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <textarea
            rows={2}
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
      </Modal>

      <Modal
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        title="Delete this category?"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setPendingDelete(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300">
              Cancel
            </button>
            <button onClick={handleDelete} className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium">
              Delete
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          Existing reports keep this category name as plain text, but it will no longer appear as an
          option when reporting new problems.
        </p>
      </Modal>
    </div>
  );
}
