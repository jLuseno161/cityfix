import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";

export default function ReportCard({ report }) {
  return (
    <Link to={`/reports/${report.id}`} className="block rounded-lg border bg-white p-4 shadow-sm hover:shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-teal-700">{report.category.name}</span>
        <StatusBadge status={report.status} />
      </div>
      <h3 className="font-semibold text-slate-900">{report.title}</h3>
      <p className="mt-1 text-sm text-slate-500">{report.area}</p>
      <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
        <span>▲ {report._count.upvotes}</span>
        <span>{new Date(report.createdAt).toLocaleDateString()}</span>
      </div>
    </Link>
  );
}