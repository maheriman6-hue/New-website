'use client';

import { useMemo, useState, useSyncExternalStore, type FormEvent } from 'react';
import { formatCallTime, PAKISTAN_TIME_ZONE, resolveCallTime } from '@/lib/call-time';
import { WHATSAPP_NUMBER } from '@/lib/contactLinks';

const noZones: string[] = [];
const featuredZones = [
  [PAKISTAN_TIME_ZONE, 'Pakistan · Karachi'],
  ['Europe/London', 'United Kingdom · London'],
  ['America/New_York', 'United States · Eastern (New York)'],
  ['America/Chicago', 'United States · Central (Chicago)'],
  ['America/Denver', 'United States · Mountain (Denver)'],
  ['America/Phoenix', 'United States · Arizona (Phoenix)'],
  ['America/Los_Angeles', 'United States · Pacific (Los Angeles)'],
  ['America/Anchorage', 'United States · Alaska (Anchorage)'],
  ['Pacific/Honolulu', 'United States · Hawaii (Honolulu)'],
  ['Europe/Rome', 'Italy · Rome'],
  ['America/St_Johns', 'Canada · Newfoundland (St. John’s)'],
  ['America/Halifax', 'Canada · Atlantic (Halifax)'],
  ['America/Toronto', 'Canada · Eastern (Toronto)'],
  ['America/Winnipeg', 'Canada · Central (Winnipeg)'],
  ['America/Regina', 'Canada · Saskatchewan (Regina)'],
  ['America/Edmonton', 'Canada · Mountain (Edmonton)'],
  ['America/Vancouver', 'Canada · Pacific (Vancouver)'],
  ['Europe/Madrid', 'Spain · Mainland (Madrid)'],
  ['Atlantic/Canary', 'Spain · Canary Islands'],
  ['Europe/Paris', 'France · Paris'],
  ['Europe/Berlin', 'Germany · Berlin'],
] as const;
const timeZones = Intl.supportedValuesOf?.('timeZone')
  .filter((zone) => !featuredZones.some(([featured]) => featured === zone)) ?? noZones;
const subscribe = () => () => {};

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const suggestedTimes = ['10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'];
const utcMonth = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const utcDay = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' });

function dateKey(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

const readCalendarClock = () => Math.floor(Date.now() / 60_000) * 60_000;
const subscribeToCalendarClock = (update: () => void) => {
  const timer = window.setInterval(update, 15_000);
  return () => window.clearInterval(timer);
};

export function ScheduleCall() {
  const zones = useSyncExternalStore(subscribe, () => timeZones, () => noZones);
  const started = useSyncExternalStore(subscribeToCalendarClock, readCalendarClock, () => null);
  const [zone, setZone] = useState('local');
  const [monthOffset, setMonthOffset] = useState(0);
  const [day, setDay] = useState('');
  const [instant, setInstant] = useState<number>();
  const [error, setError] = useState('');
  const chosenZone = zone === 'local' ? Intl.DateTimeFormat().resolvedOptions().timeZone : zone;
  const today = started === null ? '' : dateKey(started, chosenZone);
  const base = today ? new Date(`${today}T00:00Z`) : undefined;
  const month = base && new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + monthOffset, 1));
  const leading = month ? (month.getUTCDay() + 6) % 7 : 0;
  const count = month ? new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate() : 0;
  const slots = useMemo(() => day && started !== null ? suggestedTimes.flatMap((time) => {
    const times = resolveCallTime(`${day}T${time}`, chosenZone);
    return times.length === 1 && times[0] > started ? [{ time, value: times[0] }] : [];
  }) : [], [day, chosenZone, started]);
  const visitorTime = instant === undefined ? '' : formatCallTime(instant, chosenZone);
  const pakistanTime = instant === undefined ? '' : formatCallTime(instant, PAKISTAN_TIME_ZONE);

  function requestCall(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (instant === undefined || instant <= Date.now()) {
      setError('Select a future date and time from the calendar.');
      return;
    }
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    const name = `${field('firstName')} ${field('lastName')}`;
    if (['firstName', 'lastName', 'company', 'country', 'phone'].some((key) => !field(key))) {
      setError('Complete all required contact details.');
      return;
    }
    const message = [
      `Hi, I’m ${name}. I’d like to request a 30-minute call.`,
      `Selected time (${chosenZone}): ${visitorTime}`,
      `Pakistan time: ${pakistanTime}`,
      `Company: ${field('company')}`,
      `Email: ${field('email')}`,
      `Country: ${field('country')}`,
      `WhatsApp / phone: ${field('phone')}`,
      `Topic: ${field('topic')}`,
      ...(field('notes') ? [`Details: ${field('notes')}`] : []),
      'Please confirm availability and the call method.',
    ].join('\n');
    window.location.assign(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
  }

  return (
    <section id="schedule-a-call" className="schedule-call" aria-labelledby="schedule-call-heading">
      <div className="schedule-call__calendar">
        <p className="schedule-call__eyebrow">Schedule a call</p>
        <h2 id="schedule-call-heading">Talk to our team</h2>
        <p>30 minutes · Google Meet or WhatsApp</p>
        <label className="schedule-call__zone">
          Timezone
          <select value={zone} onChange={(event) => {
            setZone(event.target.value);
            setMonthOffset(0);
            setDay('');
            setInstant(undefined);
            setError('');
          }}>
            <option value="local">Your device timezone</option>
            <optgroup label="Common timezones">
              {featuredZones.map(([timeZone, label]) => <option key={timeZone} value={timeZone}>{label}</option>)}
            </optgroup>
            {zones.length > 0 && (
              <optgroup label="Other timezones">
                {zones.map((timeZone) => <option key={timeZone} value={timeZone}>{timeZone.replaceAll('_', ' ')}</option>)}
              </optgroup>
            )}
          </select>
        </label>
        {month && (
          <>
            <div className="schedule-call__month">
              <button type="button" aria-label="Previous month" disabled={monthOffset === 0} onClick={() => setMonthOffset(monthOffset - 1)}>‹</button>
              <strong aria-live="polite">{utcMonth.format(month)}</strong>
              <button type="button" aria-label="Next month" onClick={() => setMonthOffset(monthOffset + 1)}>›</button>
            </div>
            <div className="schedule-call__days" role="group" aria-label="Choose a date">
              {weekdays.map((weekday) => <span className="schedule-call__weekday" key={weekday}>{weekday}</span>)}
              {Array.from({ length: leading }, (_, index) => <span key={`blank-${index}`} aria-hidden="true" />)}
              {Array.from({ length: count }, (_, index) => {
                const date = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), index + 1));
                const key = date.toISOString().slice(0, 10);
                return (
                  <button key={key} type="button" disabled={key < today} aria-label={utcDay.format(date)} aria-pressed={day === key} onClick={() => {
                    setDay(key);
                    setInstant(undefined);
                    setError('');
                  }}>{index + 1}</button>
                );
              })}
            </div>
          </>
        )}
        {day && (
          <div className="schedule-call__slots" role="group" aria-label="Suggested call times">
            <p>{utcDay.format(new Date(`${day}T00:00Z`))} · Suggested times in {chosenZone.replaceAll('_', ' ')}</p>
            <div>
              {slots.map(({ time, value }) => (
                <button type="button" key={value} aria-pressed={instant === value} onClick={() => {
                  setInstant(value);
                  setError('');
                }}>{time}</button>
              ))}
            </div>
            {slots.length === 0 && <p>Choose another date to see suggested times.</p>}
          </div>
        )}
      </div>
      <form className="schedule-call__form" onSubmit={requestCall} onChange={() => setError('')}>
        <div className="schedule-call__wide schedule-call__summary" aria-live="polite">
          {instant === undefined ? <strong>Pick a date and time</strong> : (
            <dl className="schedule-call__times">
              <div><dt>Selected timezone</dt><dd>{visitorTime}</dd></div>
              <div><dt>Pakistan time</dt><dd>{pakistanTime}</dd></div>
            </dl>
          )}
        </div>
        <label>First name <input name="firstName" autoComplete="given-name" maxLength={60} required /></label>
        <label>Last name <input name="lastName" autoComplete="family-name" maxLength={60} required /></label>
        <label className="schedule-call__wide">Company name <input name="company" autoComplete="organization" maxLength={120} placeholder="Brand / company" required /></label>
        <label>Email <input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@company.com" required /></label>
        <label>Country <input name="country" autoComplete="country-name" maxLength={80} required /></label>
        <label>WhatsApp / Phone <input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="+ Country code and number" required /></label>
        <label>Topic
          <select name="topic">
            <option>New order / quote</option>
            <option>Custom sampling</option>
            <option>Production and lead times</option>
            <option>Other</option>
          </select>
        </label>
        <label className="schedule-call__wide">What would you like to discuss? (optional)
          <textarea name="notes" rows={3} maxLength={600} placeholder="Product type, quantity, timeline…" />
        </label>
        {error && <p className="schedule-call__wide schedule-call__error" role="alert">{error}</p>}
        <button className="contact-page__button schedule-call__submit" type="submit">Request call on WhatsApp <span aria-hidden="true">↗</span></button>
        <p className="schedule-call__wide schedule-call__confirmation">We’ll confirm the time and call method on WhatsApp.</p>
      </form>
    </section>
  );
}
