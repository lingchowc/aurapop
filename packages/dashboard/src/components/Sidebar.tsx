"use client";

import { cn, formatDate } from "@/lib/utils";
import type { Report } from "@/lib/types";

interface SidebarProps {
  reports: Report[];
  selectedReport: Report | null;
  onSelectReport: (r: Report) => void;
}

export default function Sidebar({
  reports,
  selectedReport,
  onSelectReport,
}: SidebarProps) {
  return (
    <aside className="w-96 lg:w-[400px] flex-shrink-0 overflow-y-auto border-r border-surface-600 bg-surface-800">
      <div className="flex items-center justify-between px-6 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Reports
        </h2>
        <span className="rounded-full bg-surface-600 px-2 py-0.5 text-xs text-gray-400">
          {reports.length}
        </span>
      </div>

      <div className="space-y-1 px-2">
        {reports.map((report) => (
          <button
            key={report.id}
            onClick={() => onSelectReport(report)}
            className={cn(
              "w-full rounded-lg px-3 py-3 text-left transition",
              selectedReport?.id === report.id
                ? "bg-surface-600"
                : "hover:bg-surface-700"
            )}
          >
            <div className="flex items-start gap-2">
              <span
                className={cn(
                  "mt-1.5 h-2 w-2 flex-shrink-0 rounded-full",
                  report.riskLevel === "critical"
                    ? "bg-red-500"
                    : report.riskLevel === "high"
                    ? "bg-orange-500"
                    : report.riskLevel === "medium"
                    ? "bg-yellow-500"
                    : "bg-green-500"
                )}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight text-gray-200">
                  {report.title}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wide text-gray-500">
                  {report.category}
                </p>
              </div>
            </div>
          </button>
        ))}

        {reports.length === 0 && (
          <div className="px-3 py-8 text-center text-sm text-gray-600">
            No reports generated yet
          </div>
        )}
      </div>
    </aside>
  );
}
