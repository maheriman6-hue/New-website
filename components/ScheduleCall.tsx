'use client';

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { formatCallPhone, formatCallTime, PAKISTAN_TIME_ZONE, resolveCallTime } from '@/lib/call-time';
import { WHATSAPP_NUMBER } from '@/lib/contactLinks';

const noZones: string[] = [];
const countries = [
  { name: 'Australia', code: '+61' },
  { name: 'Canada', code: '+1' },
  { name: 'France', code: '+33' },
  { name: 'Germany', code: '+49' },
  { name: 'Italy', code: '+39' },
  { name: 'Spain', code: '+34' },
  { name: 'United Kingdom', code: '+44' },
  { name: 'United States', code: '+1' },
];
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
  ['Australia/Sydney', 'Australia · Sydney'],
  ['Australia/Brisbane', 'Australia · Brisbane'],
  ['Australia/Adelaide', 'Australia · Adelaide'],
  ['Australia/Darwin', 'Australia · Darwin'],
  ['Australia/Perth', 'Australia · Perth'],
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
  const [country, setCountry] = useState('');
  const [monthOffset, setMonthOffset] = useState(0);
  const [day, setDay] = useState('');
  const [instant, setInstant] = useState<number>();
  const [error, setError] = useState('');
  const calendarRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const countryCode = countries.find(({ name }) => name === country)?.code;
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
  const selectedTime = instant !== undefined && started !== null && instant > started ? instant : undefined;
  const visitorTime = selectedTime === undefined ? '' : formatCallTime(selectedTime, chosenZone);
  const pakistanTime = selectedTime === undefined ? '' : formatCallTime(selectedTime, PAKISTAN_TIME_ZONE);

  function requestCall(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedTime === undefined || selectedTime <= Date.now()) {
      setError('Select a future date and time from the calendar.');
      const calendar = calendarRef.current;
      const nextControl = calendar?.querySelector<HTMLButtonElement>('.schedule-call__slots button')
        ?? calendar?.querySelector<HTMLButtonElement>('.schedule-call__days button:not(:disabled)');
      nextControl?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    const name = `${field('firstName')} ${field('lastName')}`;
    const countryName = country === 'other' ? field('otherCountry') : country;
    const enteredPhone = field('phone');
    if (!countryName || ['firstName', 'lastName', 'company', 'phone'].some((key) => !field(key))) {
      setError('Complete all required contact details.');
      return;
    }
    const phone = formatCallPhone(enteredPhone, countryCode);
    if (!phone) {
      setError(countryCode ? `Enter a phone number for ${countryName} (${countryCode}).` : 'Enter your full phone number with its international dialing code.');
      phoneRef.current?.focus();
      return;
    }
    const message = [
      `Hi, I’m ${name}. I’d like to request a 30-minute call.`,
      `Selected time (${chosenZone}): ${visitorTime}`,
      `Pakistan time: ${pakistanTime}`,
      `Company: ${field('company')}`,
      `Email: ${field('email')}`,
      `Country: ${countryName}`,
      `WhatsApp / phone: ${phone}`,
      `Topic: ${field('topic')}`,
      ...(field('notes') ? [`Details: ${field('notes')}`] : []),
      'Please confirm availability and the call method.',
    ].join('\n');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <section id="schedule-a-call" className="schedule-call" aria-labelledby="schedule-call-heading">
      <div className="schedule-call__calendar" ref={calendarRef}>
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
            <option value="local">Your device timezone{started !== null && zone === 'local' ? ` · ${chosenZone.replaceAll('_', ' ')}` : ''}</option>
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
                    if (day === key) return;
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
                <button type="button" key={value} aria-pressed={selectedTime === value} onClick={() => {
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
          {selectedTime === undefined ? <strong>{instant === undefined ? 'Pick a date and time' : 'That time has passed. Pick another slot.'}</strong> : (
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
        <label>Country
          <select className="schedule-call__country" name="country" autoComplete="country-name" value={country} onChange={(event) => setCountry(event.target.value)} required>
            <option value="" disabled>Select a country</option>
            {countries.map(({ name }) => <option key={name}>{name}</option>)}
            <option value="other">Other country</option>
          </select>
        </label>
        {country === 'other' && (
          <label>Country name
            <input name="otherCountry" autoComplete="country-name" maxLength={80} required />
          </label>
        )}
        <label><span id="schedule-call-phone-label">WhatsApp / Phone</span>
          <span className="schedule-call__phone">
            {countryCode && <span className="schedule-call__phone-code" id="schedule-call-dialing-code">{countryCode}</span>}
            <input ref={phoneRef} name="phone" type="tel" autoComplete="tel" aria-labelledby="schedule-call-phone-label" aria-describedby={countryCode ? 'schedule-call-dialing-code' : undefined} maxLength={40} placeholder={countryCode ? 'Phone number' : 'Full international number'} required />
          </span>
        </label>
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
        <p className="schedule-call__wide schedule-call__confirmation">Send the prefilled message in WhatsApp. We’ll confirm the time and call method there.</p>
      </form>
    </section>
  );
}
