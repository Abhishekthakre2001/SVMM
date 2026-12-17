const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatDisplayDate(value: string | Date | null | undefined) {
  if (!value) return "—";

  const dateOnly = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = value instanceof Date
    ? value
    : new Date(dateOnly ? `${value}T00:00:00+05:30` : value);
  if (Number.isNaN(date.getTime())) return "—";

  return dateFormatter.format(date);
}
