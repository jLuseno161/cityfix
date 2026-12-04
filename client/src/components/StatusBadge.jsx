import { STATUS_STYLES } from "../constants";

export default function StatusBadge({ status }) {
  const s = STATUS_STYLES[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.cls}`}>{s.label}</span>;
}