import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function ReportDetailPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    api.get(`/reports/${id}`).then((r) => setReport(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  useEffect(() => {
    if (!user) { setVoted(false); return; }
    api.get("/reports/upvoted/mine")
      .then((r) => setVoted(r.data.includes(Number(id))))
      .catch(() => {});
  }, [user, id]);

  const toggleUpvote = async () => {
    try {
      const res = voted
        ? await api.delete(`/reports/${id}/upvote`)
        : await api.post(`/reports/${id}/upvote`);
      setVoted(!voted);
      setReport((r) => ({ ...r, _count: { upvotes: res.data.upvotes } }));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!report) return <p className="p-6">Loading...</p>;

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link to="/" className="text-sm text-teal-700">← Back to all reports</Link>

      <div className="mt-4 flex items-start justify-between gap-4">
        <h1 className="text-2xl font-bold">{report.title}</h1>
        <StatusBadge status={report.status} />
      </div>
      <p className="mt-1 text-sm text-slate-500">
        {report.category.name} · {report.area} · reported by {report.author.name} on {new Date(report.createdAt).toLocaleDateString()}
      </p>
      <p className="mt-4 whitespace-pre-line">{report.description}</p>

      <div className="mt-4 flex items-center gap-3">
        {user ? (
          <button
            onClick={toggleUpvote}
            className={`rounded border px-4 py-1.5 text-sm font-medium ${voted ? "bg-teal-600 text-white" : "bg-white"}`}
          >
            ▲ {voted ? "Upvoted" : "Upvote"}
          </button>
        ) : (
          <Link to="/login" state={{ from: `/reports/${id}` }} className="text-sm text-teal-700">
            Log in to upvote
          </Link>
        )}
        <span className="text-sm">{report._count.upvotes} upvotes</span>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-semibold">Status timeline</h2>
      <ol className="space-y-3 border-l-2 border-teal-600 pl-4">
        {report.updates.map((u) => (
          <li key={u.id}>
            <StatusBadge status={u.status} />
            <span className="ml-2 text-xs text-slate-500">{new Date(u.createdAt).toLocaleString()}</span>
            {u.note && <p className="mt-1 text-sm">{u.note}</p>}
          </li>
        ))}
      </ol>
    </main>
  );
}