const pad = (value: number): string => String(value).padStart(2, '0');

const COUNT = new Intl.NumberFormat('en-US');

/** Group digits deterministically so server and client match. Null reads as a dash. */
export function formatCount(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : COUNT.format(value);
}

/** YYYY-MM-DD in UTC so server and client render identical text. */
export function formatDate(value: string | Date): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** YYYY-MM-DD HH:mm UTC so server and client render identical text. */
export function formatDateTime(value: string | Date): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDate(date)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}
