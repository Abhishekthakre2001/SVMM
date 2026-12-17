import type { ReactNode } from "react";

export type AdminTableColumn<Row> = {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  className?: string;
};

export function AdminDataTable<Row>({
  columns,
  rows,
  rowKey,
  emptyTitle,
  emptyDescription,
  loading = false,
  loadingMessage = "Loading...",
  rowNumberStart = 1,
}: {
  columns: AdminTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  emptyTitle: string;
  emptyDescription: string;
  loading?: boolean;
  loadingMessage?: string;
  rowNumberStart?: number;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      {loading ? (
        <p role="status" className="px-5 py-12 text-center text-sm text-muted">
          {loadingMessage}
        </p>
      ) : rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="bg-background text-[10px] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th scope="col" className="w-16 px-5 py-3 font-semibold">
                  S.No.
                </th>
                {columns.map((column) => (
                  <th
                    key={column.id}
                    scope="col"
                    className={`px-5 py-3 font-semibold ${column.className ?? ""}`}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row, index) => (
                <tr key={rowKey(row)} className="hover:bg-background/70">
                  <td className="px-5 py-4 text-sm text-muted">
                    {rowNumberStart + index}
                  </td>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={`px-5 py-4 text-sm text-foreground ${column.className ?? ""}`}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-5 py-12 text-center">
          <h3 className="text-sm font-semibold text-foreground">{emptyTitle}</h3>
          <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-muted">
            {emptyDescription}
          </p>
        </div>
      )}
    </div>
  );
}
