import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";

export default function NewReportPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", area: "", categoryId: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      // the API expects categoryId as a number, but a <select> gives a string
      const res = await api.post("/reports", { ...form, categoryId: Number(form.categoryId) });
      navigate(`/reports/${res.data.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Report an issue</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className="w-full rounded border px-3 py-2" name="title" placeholder="Short title (5+ characters)" value={form.title} onChange={handleChange} required />
        <select className="w-full rounded border px-3 py-2" name="categoryId" value={form.categoryId} onChange={handleChange} required>
          <option value="">Select a category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className="w-full rounded border px-3 py-2" name="area" placeholder="Area or landmark" value={form.area} onChange={handleChange} required />
        <textarea className="h-32 w-full rounded border px-3 py-2" name="description" placeholder="Describe the problem (10+ characters)" value={form.description} onChange={handleChange} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={submitting} className="rounded bg-teal-600 px-5 py-2 text-white disabled:opacity-50">
          {submitting ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </main>
  );
}