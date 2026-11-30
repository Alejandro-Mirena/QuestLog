export const HOUR = 60;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;

export function formatRelativeTime(minutes: number): string {
  if (minutes <= 0) {
    return "Ahora";
  }
  if (minutes < HOUR) {
    return `Hace ${minutes} min`;
  }
  if (minutes < DAY) {
    return `Hace ${Math.round(minutes / HOUR)} h`;
  }
  if (minutes < 2 * DAY) {
    return "Ayer";
  }
  if (minutes < WEEK) {
    return `Hace ${Math.round(minutes / DAY)} días`;
  }

  const weeks = Math.round(minutes / WEEK);
  return weeks === 1 ? "Hace 1 semana" : `Hace ${weeks} semanas`;
}
