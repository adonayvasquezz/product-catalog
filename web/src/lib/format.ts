// Formato de fechas SOLO para mostrar. Los datos siguen en UTC ISO 8601 (2026-01-15T14:30:00Z)
// y se muestran en UTC, para que todos vean la misma hora (docs/decisiones/0031).

const DATE = new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const TIME = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });

/** "2026-01-15T14:30:00Z" → { date: "15 ene 2026", time: "14:30 UTC" } */
export function formatDateParts(iso: string): { date: string; time: string } {
  const value = new Date(iso);
  return { date: DATE.format(value), time: `${TIME.format(value)} UTC` };
}

/** "2026-01-15T14:30:00Z" → "15 ene 2026, 14:30 UTC" */
export function formatDate(iso: string): string {
  const { date, time } = formatDateParts(iso);
  return `${date}, ${time}`;
}
