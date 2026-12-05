import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api";
import StatusBadge from "../../components/StatusBadge";
import { ALLOWED, STATUS_STYLES } from "../../constants";

function Row({ report, onUpdated }) {
  const next = ALLOWED[report.status];
  const [status, setStatus] = useState(next[0] || "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    try {
      const res = await api.patch(`/admin/reports/${report.id}/status`, { status, note: note || undefined });
      onUpdated(res.data);
      setNote("");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <tr className="border-t align-top">
      <td className="p-3 text-center font-semibold">{report._count.upvotes}</td>
      <td className="p-3">
        <Link to={`/reports/${report.id}`} className="font-medium text-teal-700">{report.title}</Link>
        <div className="text-xs text-slate-500">{report.category.name} · {report.area}</div>
      </td>
      <td className="p-3"><StatusBadge status={report.status} /></td>
      <td className="p-3">
        {next.length === 0 ? (
          <span className="text-xs text-slate-400">Final</span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded border px-2 py-1 text-sm">
              {next.map((s) => <option key={s} value={s}>{STATUS_STYLES[s].label}</option>)}
            </select>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="rounded border px-2 py-1 text-sm" />
            <button onClick={submit} className="rounded bg-teal-600 px-3 py-1 text-sm text-white">Update</button>
          </div>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </td>
    </tr>
  );
}

export default function AdminReportsPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get("/admin/reports", { params: { sort: "votes", limit: 50, status: filter || undefined } })
      .then((r) => setItems(r.data.items))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [filter]);

  const replace = (updated) => setItems((list) => list.map((r) => (r.id === updated.id ? updated : r)));

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Admin dashboard</h1>

      <div className="mb-4 flex gap-2 text-sm">
        {["", ...Object.keys(STATUS_STYLES)].map((s) => (
          <button key={s || "all"} onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 ${filter === s ? "bg-teal-600 text-white" : "bg-white"}`}>
            {s ? STATUS_STYLES[s].label : "All"}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Votes</th><th className="p-3">Report</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
          </thead>
          <tbody>{items.map((r) => <Row key={r.id + "-" + r.status} report={r} onUpdated={replace} />)}</tbody>
        </table>
      </div>
    </main>
  );
}