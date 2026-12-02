export const PAKISTAN_TIME_ZONE = 'Asia/Karachi';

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
