import { useEffect, useState, useRef } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import LocationPicker from "../map/LocationPicker.jsx";
import { getCategories } from "../../services/categoryService.js";
import { getAreas } from "../../services/areaService.js";
import { suggestClassification } from "../../services/reportService.js";

const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const SUGGESTION_MIN_LENGTH = 15;
const DEBOUNCE_MS = 700;

/**
 * Pure form component: takes an onSubmit(formData) callback and handles
 * all field state, client-side validation, and image preview itself.
 * Used by pages/ReportProblem.jsx.
 */
export default function ProblemForm({ onSubmit, submitting }) {
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    severity: "",
    area: "",
    location: "",
  });
  const [coords, setCoords] = useState({ lat: null, lng: null });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");

  const [suggestion, setSuggestion] = useState(null);
  const [suggestionDismissed, setSuggestionDismissed] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
    getAreas().then(setAreas).catch(() => setAreas([]));
  }, []);

  // Debounced "Smart Category Suggestion" — a free, rule-based keyword
  // matcher (see server/services/aiService.js), not a language model.
  useEffect(() => {
    clearTimeout(debounceRef.current);
    setSuggestionDismissed(false);

    if (form.description.trim().length < SUGGESTION_MIN_LENGTH) {
      setSuggestion(null);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const result = await suggestClassification(form.description);
        setSuggestion(result);
      } catch {
        setSuggestion(null);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceRef.current);
  }, [form.description]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function applySuggestion() {
    if (!suggestion) return;
    setForm((f) => ({ ...f, category: suggestion.suggestedCategory, severity: suggestion.suggestedSeverity }));
    setSuggestionDismissed(true);
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.title || !form.description || !form.category || !form.severity || !form.area) {
      setError("Please fill in every field before submitting.");
      return;
    }
    if (coords.lat === null || coords.lng === null) {
      setError("Please select the problem's location on the map.");
      return;
    }

    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => fd.append(key, value));
    fd.append("latitude", coords.lat);
    fd.append("longitude", coords.lng);
    if (imageFile) fd.append("image", imageFile);

    onSubmit(fd);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="Short summary, e.g. 'Waterlogging near Mirpur 10 market'"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Describe the problem in detail — Bangla or English both work."
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        {suggestion && !suggestionDismissed && (
          <div className="mt-2 flex items-start gap-2 bg-brand-50 border border-brand-200 rounded-lg p-3">
            <Sparkles className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
            <div className="flex-1 text-xs">
              <p className="font-semibold text-brand-800">Smart Category Suggestion</p>
              <p className="text-brand-700 mt-0.5">
                Category: <strong>{suggestion.suggestedCategory}</strong> &middot; Severity:{" "}
                <strong>{suggestion.suggestedSeverity}</strong> &middot; Confidence:{" "}
                <strong>{Math.round(suggestion.confidence * 100)}%</strong>
              </p>
              <p className="text-brand-500 mt-1">
                Based on free keyword matching — not AI. You can accept it or pick your own values below.
              </p>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={applySuggestion} className="font-semibold text-brand-700">
                  Use this suggestion
                </button>
                <button type="button" onClick={() => setSuggestionDismissed(true)} className="text-brand-400">
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => update("category", e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Severity</label>
          <select
            value={form.severity}
            onChange={(e) => update("severity", e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Select severity</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Area</label>
          <select
            value={form.area}
            onChange={(e) => update("area", e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Select an area</option>
            {areas.map((a) => (
              <option key={a._id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Landmark / Location note <span className="text-slate-400">(optional)</span>
          </label>
          <input
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="e.g. near Sonali Bank, Road 5"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Pin the location</label>
        <LocationPicker
          value={coords}
          onChange={(lat, lng) => setCoords({ lat, lng })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Photo <span className="text-slate-400">(optional)</span>
        </label>
        <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded-lg cursor-pointer text-sm text-slate-500 hover:border-brand-400 w-fit">
          <ImagePlus className="w-4 h-4" />
          {imageFile ? imageFile.name : "Upload a photo (jpg, png, webp — up to 5MB)"}
          <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleImageChange} />
        </label>
        {imagePreview && (
          <img src={imagePreview} alt="Preview" className="mt-3 h-40 rounded-lg object-cover border border-slate-200" />
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Report"}
      </button>
    </form>
  );
}
