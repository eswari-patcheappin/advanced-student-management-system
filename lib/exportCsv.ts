export type CsvValue =
  | string
  | number
  | boolean
  | null
  | undefined;

export type CsvColumn<T> = {
  header: string;
  accessor: (row: T) => CsvValue;
};

// ESCAPE CSV VALUES

function escapeCsvValue(value: CsvValue): string {
  let text =
    value === null || value === undefined
      ? ""
      : String(value);

  // PREVENT SPREADSHEET FORMULA INJECTION

  if (
    typeof value === "string" &&
    (/^\s*[=+\-@]/.test(text) ||
      /^[\t\r\n]/.test(text))
  ) {
    text = "'" + text;
  }

  // ESCAPE DOUBLE QUOTES

  text = text.replace(/"/g, '""');

  return `"${text}"`;
}

// EXPORT CSV FILE

export function exportCsv<T>(
  filename: string,
  columns: CsvColumn<T>[],
  rows: T[],
): void {
  if (rows.length === 0) {
    return;
  }

  // CREATE HEADER ROW

  const headers = columns
    .map((column) =>
      escapeCsvValue(column.header),
    )
    .join(",");

  // CREATE DATA ROWS

  const dataRows = rows.map((row) =>
    columns
      .map((column) =>
        escapeCsvValue(column.accessor(row)),
      )
      .join(","),
  );

  // COMBINE CSV CONTENT

  const csvContent = [
    headers,
    ...dataRows,
  ].join("\r\n");

  // CREATE DOWNLOADABLE FILE

  const blob = new Blob(
    ["\uFEFF", csvContent],
    {
      type: "text/csv;charset=utf-8;",
    },
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = filename.endsWith(".csv")
    ? filename
    : `${filename}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}