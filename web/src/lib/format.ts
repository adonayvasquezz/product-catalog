/** "2026-01-15T14:30:00Z" → "2026-01-15 14:30:00 UTC". Las fechas se muestran en UTC (docs/decisiones/0031). */
export function formatUtc(iso: string): string {
  return iso.replace("T", " ").replace("Z", " UTC");
}
