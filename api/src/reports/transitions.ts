import { ReportStatus } from "@prisma/client";

const ALLOWED: Record<ReportStatus, ReportStatus[]> = {
  REPORTED: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["RESOLVED", "REJECTED"],
  RESOLVED: [],
  REJECTED: [],
};

export function canTransition(from: ReportStatus, to: ReportStatus): boolean {
  return ALLOWED[from].includes(to);
}