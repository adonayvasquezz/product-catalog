// Fechas de la API: siempre en UTC y con el formato del PDF (§4): 2026-01-15T14:30:00Z.

const ISO_UTC = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$/;

/** Lee "2026-01-15T14:30:00Z". Devuelve null si el formato no es ese o si la fecha no existe. */
export function parseIsoUtc(value: string): Date | null {
  const match = ISO_UTC.exec(value);
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  return utcDate(year, month, day, hour, minute, second);
}

/**
 * Crea una fecha UTC solo si existe en el calendario.
 * Date.UTC no falla con un 30 de febrero: lo convierte en silencio al 2 de marzo.
 */
export function utcDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): Date | null {
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const exists =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second;
  return exists ? date : null;
}

/** Escribe "2026-01-15T14:30:00Z": sin milisegundos, a diferencia de toISOString(). */
export function formatIsoUtc(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}
