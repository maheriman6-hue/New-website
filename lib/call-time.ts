export const PAKISTAN_TIME_ZONE = 'Asia/Karachi';

export function formatCallPhone(value: string, code?: string) {
  const compact = value.replace(/[\s().-]/g, '').replace(/^00/, '+');
  const international = compact.startsWith('+');
  if ((international && code && !compact.startsWith(code)) || (!international && !code)) return;

  let national = international && code ? compact.slice(code.length) : compact;
  if (!international && code === '+1') national = national.replace(/^1(?=\d{10}$)/, '');
  // Italy retains the leading zero in international landline numbers.
  if (code && code !== '+39') national = national.replace(/^0/, '');

  const phone = code ? `${code}${national}` : national;
  if (code === '+1' && !/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(phone)) return;
  if (/^\+[1-9]\d{6,14}$/.test(phone)) return phone;
}

export function resolveCallTime(value: string, timeZone: string) {
  const wallTime = Date.parse(`${value}Z`);
  if (!Number.isFinite(wallTime)) return [];

  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const readWallTime = (instant: number) => {
    const parts = Object.fromEntries(clock.formatToParts(instant).map(({ type, value }) => [type, value]));
    return Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}Z`);
  };

  // Sample both sides of a possible daylight-saving transition.
  const day = 86_400_000;
  const candidates = new Set([wallTime - day, wallTime, wallTime + day].map(
    (instant) => wallTime - (readWallTime(instant) - instant),
  ));
  return Array.from(candidates).filter((instant) => Number.isFinite(instant) && readWallTime(instant) === wallTime);
}

export function formatCallTime(instant: number, timeZone: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(instant);
}
