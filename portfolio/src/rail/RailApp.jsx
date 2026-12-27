import { useCallback, useEffect, useRef, useState } from 'react';
import { LAST, SECTIONS, STOPS, TRAINS, stationName } from './journey';
import { halt, trainNumber, trainTime } from './timetable';
import { createSound } from './sound';
import Led from './Led';
import Panel from './Panels';
import QuickView from './QuickView';

const RIDE_MS = 26000; // time to ride one leg when a button is pressed; keeps the train near 110 km/h
const DOOR_MS = 620; // matches the door transition in rail.css
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const maxScroll = () => document.documentElement.scrollHeight - innerHeight;

const ICONS = {
  night: 'M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z',
  day: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',
  horn: 'M3 10v4h4l12 5V5L7 10zM22 9v6',
  on: 'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  off: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4.5v15l12-7.5z',
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// Where to watch the ride from. The film cuts between all of them.
const VIEWS = [['film', 'Film'], ['window', 'Window'], ['door', 'Door'], ['cab', 'Driver'], ['aerial', 'Aerial']];

// What the second line of the train board says, one entry at a time.
function messages(at, next, place, dir, number) {
  if (at === null) return place ? [`Passing ${place}`, `Next ${stationName(next)}`] : [`Next ${stationName(next)}`];
  const [ta, , hi] = STOPS[at].names;
  const due = halt(number, at);
  const times = due ? [due[0] && `Arr ${due[0]}`, due[1] && `Dep ${due[1]}`].filter(Boolean).join('  ') : 'No scheduled stop';
  return [stationName(at), times, ta, hi, at === LAST ? 'Journey complete' : `Next ${stationName(Math.max(0, at + dir) || 1)}`];
}

export default function RailApp() {
  const [params] = useState(() => new URLSearchParams(location.search));
  const [reduced] = useState(() => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  const [mood, setMood] = useState(params.get('m') === 'day' ? 'day' : 'night');
  const [audio, setAudio] = useState('off');
  const [status, setStatus] = useState('loading'); // loading, ready, failed
  const [at, setAt] = useState(0); // the stop the train stands at, null between stops
  const [next, setNext] = useState(1);
  const [kmh, setKmh] = useState(0);
  const [time, setTime] = useState(() => trainTime(0, trainNumber(mood, 1), 1).text);
  const [line, setLine] = useState(0);
  const [dir, setDir] = useState(1); // 1 towards Chennai, -1 back towards Tiruppur
  const [place, setPlace] = useState(null); // the real place being passed
  const [view, setView] = useState('film');
  const [paused, setPaused] = useState(false); // the visitor stopped the moving board and platform
  const [lost, setLost] = useState(false); // the browser took the graphics card away
  const [quick, setQuick] = useState(false);
  const still = reduced || paused;
  const [doors, setDoors] = useState({ shut: false, to: 0 });
  const stage = useRef(null);
  const journey = useRef(null);
  const sound = useRef(null);
  const cards = useRef([]);
  const marker = useRef(null);
  const skip = useRef(null);
  const spot = useRef(0);
  const ride = useRef(0);
  const latest = useRef({});
  const follow = useRef(false); // move the keyboard focus along with the ride

  const getSound = () => (sound.current ??= createSound());

  const horn = async () => {
    journey.current?.flash();
    try { await getSound().horn(); } catch (err) { console.error(err); setAudio('unavailable'); }
  };
  useEffect(() => { latest.current = { mood, horn, view, paused }; });

  // Load the 3D scene after the first paint, so the words are readable straight away.
  useEffect(() => {
    let gone = false, stop = () => {};
    const fixed = params.get('p'); // ?p=2.5 opens at a given point, for screenshots
    const linked = STOPS.findIndex((s) => `#${s.code}` === location.hash);
    import('./scene').then(({ createJourney }) => (gone ? null : createJourney(stage.current, { reducedMotion: reduced, mood: latest.current.mood }))).then((j) => {
      if (gone || !j) { j?.dispose(); return; }
      journey.current = j;
      j.setMood(latest.current.mood);
      j.onHorn(() => latest.current.horn());
      j.setView(latest.current.view);
      j.setPaused(latest.current.paused);
      j.onLost(setLost);
      let spoken = 0;
      j.onFrame(({ p, dir: way, time: clock, speed, passing, inside, place: name, moving }) => {
        spot.current = p;
        cards.current.forEach((card, i) => {
          const o = Math.min(1, Math.max(0, 1.6 - Math.abs(p - i) * 10));
          card.style.opacity = o;
          card.style.transform = reduced ? '' : `translateY(${(1 - o) * -18}px)`;
          card.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        });
        marker.current.style.left = `${(p / LAST) * 100}%`;
        const stop = Math.round(p);
        setAt(Math.abs(p - stop) < 0.1 ? stop : null);
        setDir(way);
        setTime(clock);
        setPlace(moving ? name : null);
        setNext(way > 0 ? Math.min(LAST, Math.floor(p) + 1) : Math.max(0, Math.ceil(p) - 1));
        if (performance.now() - spoken > 250) {
          spoken = performance.now();
          setKmh(speed < 0.4 ? 0 : Math.round(Math.min(110, speed * 3.6))); // 110 is the limit for these trains
        }
        sound.current?.update(p, speed, passing, inside);
      });
      const scroll = () => j.setProgress(fixed === null ? (scrollY / maxScroll()) * LAST : Number(fixed));
      if (linked > 0) scrollTo(0, (linked / LAST) * maxScroll());
      scroll();
      j.setProgress(fixed === null ? (scrollY / maxScroll()) * LAST : Number(fixed), true, params.get('d') === 'back' ? -1 : 1);
      addEventListener('scroll', scroll, { passive: true });
      stop = () => { removeEventListener('scroll', scroll); j.dispose(); };
      setStatus('ready');
    }).catch((err) => { // no WebGL: the same panels, as an ordinary page
      console.error(err);
      if (!gone) setStatus('failed');
    });
    return () => { gone = true; stop(); sound.current?.close(); sound.current = null; };
  }, [params, reduced]);

  useEffect(() => { journey.current?.setMood(mood); }, [mood]);
  useEffect(() => { journey.current?.setView(view); }, [view]);
  useEffect(() => { journey.current?.setPaused(paused); }, [paused]);

  // The board line turns over every few seconds.
  useEffect(() => {
    const timer = setInterval(() => { setLine((n) => n + 1); }, 3200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setLine(0);
    if (at === null || status !== 'ready') return;
    if (params.get('p') === null) history.replaceState(null, '', at ? `#${STOPS[at].code}` : location.pathname + location.search);
    if (at) sound.current?.chime();
  }, [at, place, status, params]);

  // A button that was pressed disappears as the train leaves. Hand the focus to the skip button,
  // then to the next panel, so keyboard and screen reader users are not sent back to the top.
  useEffect(() => {
    if (!follow.current || status !== 'ready') return undefined;
    let tries = 0;
    const timer = setInterval(() => { // the old panel takes a few seconds to fade
      const now = document.activeElement;
      const lostFocus = !now || now === document.body || now.checkVisibility?.({ visibilityProperty: true }) === false;
      if (lostFocus) (at === null ? skip.current : cards.current[at])?.focus({ preventScroll: true });
      if (lostFocus || ++tries > 20) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [at, status]);

  // Any input from the visitor takes the controls back.
  const cancel = useCallback(() => { ride.current++; }, []);
  useEffect(() => {
    const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Escape'];
    const key = (e) => { if (keys.includes(e.key)) cancel(); };
    addEventListener('wheel', cancel, { passive: true });
    addEventListener('touchmove', cancel, { passive: true });
    addEventListener('keydown', key);
    return () => {
      removeEventListener('wheel', cancel);
      removeEventListener('touchmove', cancel);
      removeEventListener('keydown', key);
      cancel();
    };
  }, [cancel]);

  // One stop away: ride there. Further: the coach doors close, and open at the new station.
  const goTo = async (i, hurry = false) => {
    follow.current = true;
    if (status !== 'ready') {
      cards.current[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
      return;
    }
    const target = () => (i / LAST) * maxScroll();
    const facing = i < spot.current ? -1 : 1;
    const jump = () => { scrollTo(0, target()); journey.current.setProgress(i, true, facing); };
    const turn = ++ride.current;
    const legs = Math.abs(i - spot.current);
    if (reduced || legs < 0.02) { jump(); return; }
    if (hurry || legs > 1.1) {
      setDoors({ shut: true, to: i });
      await wait(DOOR_MS + 250);
      if (journey.current) jump();
      await wait(350);
      setDoors({ shut: false, to: i });
      return;
    }
    const from = scrollY, began = performance.now(), time = Math.max(1200, RIDE_MS * legs);
    const step = (now) => {
      if (ride.current !== turn) return;
      const t = Math.min(1, (now - began) / time);
      scrollTo(0, from + (target() - from) * t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const toggleSound = async () => {
    const on = audio !== 'on';
    try {
      if (on) setAudio('loading');
      await getSound().set(on);
      setAudio(on ? 'on' : 'off');
    } catch (err) {
      console.error(err);
      setAudio('unavailable');
    }
  };

  const train = TRAINS[mood];
  const failed = status === 'failed';
  const number = trainNumber(mood, dir);
  const said = messages(at, next, place, dir, number);
  const due = at === null ? null : halt(number, at);
  const text = still ? said[0] : said[line % said.length];

  return (
    <div className={failed ? 'rail plain' : 'rail'} data-mood={mood} data-way={dir > 0 ? 'out' : 'back'}>
      <a className="skip" href="/">Go to the main site, without the train</a>
      <div id="stage" ref={stage} aria-hidden="true" />
      {!failed && <div style={{ height: `${LAST * 320}vh` }} />}

      <header className="board">
        <div><Led text={`${number} ${train.name}`} still={still} color="#ffb52e" /><Led text={time} align="right" still color="#ff5a3c" /></div>
        <div><Led text={status === 'loading' ? 'Train is being placed on platform' : text} still={still} color="#5be37a" /><Led text={kmh ? `${kmh} km/h` : 'Halt'} align="right" still color="#ffb52e" /></div>
        <p className="sr" role="status">
          {at === null ? '' : `Train ${number} ${train.name} is at ${stationName(at)}. ${due ? `Arrival ${due[0] ?? 'none, it starts here'}, departure ${due[1] ?? 'none, it ends here'}.` : 'It has no scheduled stop here.'} This stop: ${SECTIONS[at]}.`}
        </p>
      </header>

      <nav className="cab" aria-label="Train and sound">
        <div className="lever" role="group" aria-label="Choose a train">
          {Object.entries(TRAINS).map(([k, t]) => (
            <button type="button" key={k} aria-pressed={mood === k} aria-label={t.label} title={t.label} onClick={() => setMood(k)}><Icon name={k} /><span>{t.label}</span></button>
          ))}
        </div>
        <button type="button" className="horn" aria-label="Horn" title="Horn" onClick={horn}><Icon name="horn" /><span>Horn</span></button>
        <button type="button" aria-label={`Sound ${audio}`} title="Sound" aria-pressed={audio === 'on'} onClick={toggleSound} disabled={audio === 'loading'}><Icon name={audio === 'on' ? 'on' : 'off'} /><span>Sound {audio}</span></button>
        {!reduced && <button type="button" aria-label="Pause moving scenery and board" title="Pause" aria-pressed={paused} onClick={() => setPaused(!paused)}><Icon name={paused ? 'play' : 'pause'} /><span>{paused ? 'Paused' : 'Pause'}</span></button>}
        <button type="button" className="text" onClick={() => setQuick(true)}>Quick view</button>
        <a href="/">Main site</a>
      </nav>

      <main>
        {STOPS.map((s, i) => (
          <section key={s.code} className="card" tabIndex={-1} aria-label={`${stationName(i)}: ${SECTIONS[i]}`} ref={(el) => { cards.current[i] = el; }}>
            <Panel i={i} mood={mood} active={failed || at === i} still={still} dir={dir} onRide={(n) => goTo(n)} />
          </section>
        ))}
      </main>

      {status === 'ready' && at === null && (
        <div className="seats">
          <div className="lever" role="group" aria-label="Watch from">
            {VIEWS.map(([k, label]) => <button type="button" key={k} aria-pressed={view === k} onClick={() => setView(k)}>{label}</button>)}
          </div>
          <button type="button" className="plate" ref={skip} onClick={() => goTo(next, true)}>Skip to {stationName(next)}</button>
        </div>
      )}

      {lost && (
        <div className="lost" role="alert">
          <p>The picture has stopped, because the browser ran out of graphics memory. It may come back by itself.</p>
          <button type="button" className="plate go" onClick={() => location.reload()}>Reload</button>
          <button type="button" className="plate" onClick={() => setQuick(true)}>Quick view</button>
        </div>
      )}
      <QuickView open={quick} onClose={() => setQuick(false)} />

      <nav className="route" aria-label="Stations">
        <div className="track">
          <span className="marker" ref={marker} aria-hidden="true">
            <svg viewBox="0 0 64 22"><path d="M0 4h38v13H0z" fill={mood === 'night' ? '#b0231e' : '#1f4f96'} /><path d="M3 7h32v4H3z" fill="#ffd493" /><path d="M40 4h15q4 0 6 5l3 8H40z" fill="#e9e6df" /><path d="M40 12h22l1 2H40z" fill="#c4361f" /><path d="M4 19h32M43 19h17" stroke="#9aa0a6" strokeWidth="4" strokeDasharray="4 3" /></svg>
          </span>
          <ol>
            {STOPS.map((s, i) => (
              <li key={s.code} style={{ left: `${(i / LAST) * 100}%` }}>
                <button type="button" onClick={() => goTo(i)} aria-current={at === i ? 'location' : undefined} aria-label={`${stationName(i)}, ${SECTIONS[i]}`}>
                  <i /><b>{s.code}</b><span>{SECTIONS[i]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className={doors.shut ? 'doors shut' : 'doors'} aria-hidden="true">
        <div><i /></div><div><i /></div>
        <p><span>Next stop</span>{stationName(doors.to)}</p>
      </div>
    </div>
  );
}
