/** When an event takes place. Days are "2027-05-16" and the time "19:00", both in Tunis; empty when unknown. */
export interface EventDates {
  dateStart: string;
  /** Empty for a single day. */
  dateEnd: string;
  startTime: string;
}

const DAY = 86_400_000;
const utc = (day: string) => new Date(`${day}T00:00:00Z`);

export const isDay = (value: string) =>
  /^20\d{2}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(utc(value).getTime()) && utc(value).toISOString().startsWith(value);
export const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** The end of its last day in Tunis (UTC+1), or null without a date. */
export function eventEnd({ dateStart, dateEnd }: Pick<EventDates, 'dateStart' | 'dateEnd'>): number | null {
  const day = dateEnd || dateStart;
  return isDay(day) ? utc(day).getTime() + 23 * 3_600_000 : null;
}

/** How many days it lasts, or null when the dates are missing or in the wrong order. */
export function dayCount(dateStart: string, dateEnd: string): number | null {
  const end = dateEnd || dateStart;
  return isDay(dateStart) && isDay(end) && end >= dateStart ? (utc(end).getTime() - utc(dateStart).getTime()) / DAY + 1 : null;
}

/** "16 & 17 mai 2027", "25 au 27 septembre 2026", "30 avril au 2 mai 2027 — 19h00"... */
export function eventDateLabel({ dateStart, dateEnd, startTime }: EventDates, locale: 'fr' | 'en'): string {
  if (!isDay(dateStart)) return '';
  const fr = locale === 'fr';
  const parts = (value: string) => {
    const date = utc(value);
    const number = date.getUTCDate();
    return {
      day: fr && number === 1 ? '1er' : String(number),
      month: date.toLocaleDateString(fr ? 'fr-FR' : 'en-US', { month: 'long', timeZone: 'UTC' }),
      year: value.slice(0, 4),
    };
  };
  const dayMonth = ({ day, month }: { day: string; month: string }) => (fr ? `${day} ${month}` : `${month} ${day}`);
  const full = (days: string, year: string) => (fr ? `${days} ${year}` : `${days}, ${year}`);
  const a = parts(dateStart);
  let label = full(dayMonth(a), a.year);
  if (isDay(dateEnd) && dateEnd > dateStart) {
    const b = parts(dateEnd);
    const to = fr ? 'au' : 'to';
    if (a.year !== b.year) label = `${label} ${to} ${full(dayMonth(b), b.year)}`;
    else if (a.month !== b.month) label = full(`${dayMonth(a)} ${to} ${dayMonth(b)}`, b.year);
    else {
      const next = dayCount(dateStart, dateEnd) === 2;
      label = full(dayMonth({ day: `${a.day} ${next ? '&' : to} ${b.day}`, month: a.month }), a.year);
    }
  }
  if (!isTime(startTime)) return label;
  const [hours, minutes] = startTime.split(':');
  const time = fr ? `${Number(hours)}h${minutes}` : `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? 'AM' : 'PM'}`;
  return `${label} — ${time}`;
}
