import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import StatusBadge from "../components/StatusBadge";

export default function ReportDetailPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/reports/${id}`).then((r) => setReport(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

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

      <div className="mt-4 text-sm font-medium">▲ {report._count.upvotes} upvotes</div>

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