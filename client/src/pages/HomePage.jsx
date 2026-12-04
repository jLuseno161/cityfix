import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import SearchBar from "../components/SearchBar";
import ReportCard from "../components/ReportCard";
import { STATUS_STYLES } from "../constants";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let ignore = false; // prevents an older, slower response overwriting a newer one
    setLoading(true);
    setError("");
    api
      .get("/reports", {
        params: {
          search: search || undefined,
          categoryId: categoryId || undefined,
          status: status || undefined,
          sort,
          page,
          limit: 9,
        },
      })
      .then((r) => { if (!ignore) setData(r.data); })
      .catch((e) => { if (!ignore) setError(errorMessage(e)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [search, categoryId, status, sort, page]);

  // any filter change goes back to page 1
  const change = (setter) => (value) => { setter(value); setPage(1); };

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Community reports</h1>
      <p className="mb-4 text-slate-500">Spot a problem in your area? See what has been reported, upvote what affects you too.</p>

      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2"><SearchBar onSearch={change(setSearch)} /></div>
        <select className="rounded border px-3 py-2" value={categoryId} onChange={(e) => change(setCategoryId)(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="rounded border px-3 py-2" value={status} onChange={(e) => change(setStatus)(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_STYLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      <div className="mb-4 flex gap-2 text-sm">
        {[["newest", "Newest"], ["votes", "Most upvoted"]].map(([value, label]) => (
          <button key={value} onClick={() => change(setSort)(value)}
            className={`rounded-full border px-3 py-1 ${sort === value ? "bg-teal-600 text-white" : "bg-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {loading && <p>Loading reports...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && data.items.length === 0 && <p>No reports match your filters.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((r) => <ReportCard key={r.id} report={r} />)}
      </div>

      <div className="mt-8 flex items-center justify-center gap-4">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">Previous</button>
        <span className="text-sm">Page {page} of {data.totalPages || 1}</span>
        <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
      </div>
    </main>
  );
}