export const STATUS_STYLES = {
  REPORTED: { label: "Reported", cls: "bg-amber-100 text-amber-800" },
  IN_PROGRESS: { label: "In progress", cls: "bg-blue-100 text-blue-800" },
  RESOLVED: { label: "Resolved", cls: "bg-green-100 text-green-800" },
  REJECTED: { label: "Rejected", cls: "bg-red-100 text-red-800" },
};

export const ALLOWED = {
  REPORTED: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["RESOLVED", "REJECTED"],
  RESOLVED: [],
  REJECTED: [],
};