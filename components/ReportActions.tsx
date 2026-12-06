"use client";

import {
  Download,
  Printer,
} from "lucide-react";

import {
  exportCsv,
  type CsvColumn,
} from "@/lib/exportCsv";

type ReportActionsProps<T> = {
  filename: string;
  columns: CsvColumn<T>[];
  rows: T[];
};

export default function ReportActions<T>({
  filename,
  columns,
  rows,
}: ReportActionsProps<T>) {
  function handleExport() {
    const date = new Date()
      .toISOString()
      .slice(0, 10);

    exportCsv(
      `${filename}-${date}`,
      columns,
      rows,
    );
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-3">

      {/* EXPORT CSV BUTTON */}

      <button
        type="button"
        onClick={handleExport}
        disabled={rows.length === 0}
        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Download size={17} />
        Export CSV
      </button>

      {/* PRINT BUTTON */}

      <button
        type="button"
        onClick={handlePrint}
        disabled={rows.length === 0}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Printer size={17} />
        Print Report
      </button>

    </div>
  );
}