import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Loader from "../../components/common/Loader.jsx";
import Modal from "../../components/common/Modal.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getAreas, createArea, updateArea, deleteArea } from "../../services/areaService.js";

const EMPTY_FORM = { name: "", city: "Dhaka", population: "", latitude: "", longitude: "" };

export default function ManageAreas() {
  const { showToast } = useToast();
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  async function load() {
    setLoading(true);
    setAreas(await getAreas());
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

  function openEdit(area) {
    setEditingId(area._id);
    setForm({
      name: area.name,
      city: area.city,
      population: area.population,
      latitude: area.latitude,
      longitude: area.longitude,
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateArea(editingId, form);
        showToast("Area updated.");
      } else {
        await createArea(form);
        showToast("Area created.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not save area.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await deleteArea(pendingDelete);
      setAreas((as) => as.filter((a) => a._id !== pendingDelete));
      showToast("Area deleted.");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete area.", "error");
    } finally {
      setPendingDelete(null);
    }
  }

  if (loading) return <Loader label="Loading areas..." />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-slate-900">Manage Areas</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Area
        </button>
      </div>
      <p className="text-slate-500 mb-6">{areas.length} areas.</p>

      <div className="space-y-2">
        {areas.map((a) => (
          <div key={a._id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex-1 min-w-0">
              <div className="font-medium text-slate-800">{a.name}, {a.city}</div>
              <div className="text-xs text-slate-400">
                Population {a.population.toLocaleString()} &middot; {a.latitude.toFixed(3)}, {a.longitude.toFixed(3)}
              </div>
            </div>
            <button onClick={() => openEdit(a)} className="text-slate-400 hover:text-brand-700">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => setPendingDelete(a._id)} className="text-slate-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit area" : "Add area"}>
        <form onSubmit={handleSave} className="space-y-3">
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="number"
            placeholder="Population"
            value={form.population}
            onChange={(e) => setForm((f) => ({ ...f, population: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              step="any"
              placeholder="Latitude"
              value={form.latitude}
              onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              required
              type="number"
              step="any"
              placeholder="Longitude"
              value={form.longitude}
              onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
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
        title="Delete this area?"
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
          Existing reports referencing this area will keep their area name as plain text, but it will no
          longer appear in dropdowns or rankings.
        </p>
      </Modal>
    </div>
  );
}
