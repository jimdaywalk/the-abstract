/* ==================================================================
   CALENDAR 予定: the campaign calendar (campaigns/<name>/calendar.json).
   Read only. A planning view: nothing here schedules or publishes;
   the owner posts every item by hand. Times are Japan Standard Time.
   ================================================================== */
import React, { useEffect, useMemo, useState } from 'react';

const DAY = 864e5;
const WD = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const WDJ = ['月', '火', '水', '木', '金', '土', '日'];
const CH = { feed: 'FEED', reel: 'REEL', story: 'STORY' };
const PHASE = { 1: 'Introduce the personality', 2: 'Introduce the gathering', 3: 'After the gathering' };
const art = (p) => (p ? '/art/' + p : null);
const utc = (d) => new Date(d + 'T00:00:00Z');
const iso = (t) => new Date(t).toISOString().slice(0, 10);

export function CalendarView() {
  const [data, setData] = useState(null);
  const [ci, setCi] = useState(0);
  const [sel, setSel] = useState(null);
  useEffect(() => { fetch('/api/calendar').then((r) => r.json()).then(setData); }, []);
  const cal = data && data.calendars[ci];
  const weeks = useMemo(() => {
    if (!cal || !cal.items.length) return [];
    const ds = cal.items.map((i) => utc(i.date).getTime());
    let start = Math.min(...ds); start -= ((new Date(start).getUTCDay() + 6) % 7) * DAY; /* back to Monday */
    const end = Math.max(...ds);
    const out = [];
    for (let w = start; w <= end; w += 7 * DAY) out.push([...Array(7)].map((_, k) => iso(w + k * DAY)));
    return out;
  }, [cal]);
  if (!data) return <main className="cal"><p className="hint pad">Loading the calendar…</p></main>;
  if (!cal) return <main className="cal"><p className="hint pad">No campaign calendar yet (campaigns/*/calendar.json).</p></main>;
  const byDay = (d) => cal.items.filter((i) => i.date === d).sort((a, b) => a.time.localeCompare(b.time));
  const feed = cal.items.filter((i) => i.channel !== 'story').sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const ev = cal.event || {};
  return (
    <main className="cal">
      <header className="cal-h">
        <div>
          <span className="kicker">{cal.timezone} · manual publishing only</span>
          <h1>{cal.campaign}</h1>
          <p className="hint">{cal.note} Gathering: {ev.weekday} {ev.date}, {ev.city}. Confirmed: {(ev.confirmed || []).join(', ')}. Not confirmed: {(ev.unconfirmed || []).join('; ')}.</p>
        </div>
        {data.calendars.length > 1 && <select value={ci} onChange={(e) => setCi(+e.target.value)}>{data.calendars.map((c, i) => <option key={c.folder} value={i}>{c.campaign}</option>)}</select>}
        <span className="cal-legend">{Object.entries(CH).map(([k, v]) => <b key={k} className={'cal-ch ch-' + k}>{v}</b>)}</span>
      </header>
      <div className="cal-body">
        <div className="cal-grid">
          {WD.map((d, k) => <div key={d} className="cal-wd">{d} <span lang="ja">{WDJ[k]}</span></div>)}
          {weeks.flat().map((d) => {
            const items = byDay(d), isEvent = d === ev.date;
            return (
              <div key={d} className={'cal-day' + (isEvent ? ' event' : '') + (items.length ? '' : ' empty')}>
                <div className="cal-dn">{Number(d.slice(8))}{isEvent && <em>GATHERING</em>}</div>
                {items.map((i, k) => (
                  <button type="button" key={k} className={'cal-item ch-' + i.channel + (i.optional ? ' opt' : '') + (sel === i ? ' on' : '')} onClick={() => setSel(i)}>
                    <span className="cal-t">{i.time}</span><b className={'cal-ch ch-' + i.channel}>{CH[i.channel]}</b>
                    <span className="cal-title">{i.title}</span>
                    {i.status === 'ready' ? <i className="cal-st ready">Ready</i> : <i className="cal-st">Draft</i>}
                    {i.dependsOn.length > 0 && <i className="cal-dep">needs {i.dependsOn.join(', ')}</i>}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
        <aside className="cal-side">
          {sel ? (
            <div className="cal-detail">
              <span className="kicker">{sel.date} · {sel.time} JST · Phase {sel.phase}: {PHASE[sel.phase]}</span>
              <h2>{sel.title}</h2>
              {sel.asset && <img src={art(sel.asset)} alt="" />}
              <p className="hint">{sel.note}</p>
              {sel.study && <p className="hint">Artwork: study {sel.study}</p>}
              {sel.dependsOn.length > 0 && <p className="st-note">Needs before posting: {sel.dependsOn.join(', ')}</p>}
            </div>
          ) : <p className="hint">Select an item to see its draft.</p>}
          <span className="kicker">Profile grid (feed and Reels, newest first)</span>
          <div className="cr-grid cal-pg">
            {feed.map((i, k) => <div key={k} className="cr-tile" title={`${i.date} ${i.title}`}>{i.asset ? <img src={art(i.asset)} alt="" /> : null}</div>)}
          </div>
        </aside>
      </div>
    </main>
  );
}
