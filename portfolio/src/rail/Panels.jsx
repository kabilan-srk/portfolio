import { useState } from 'react';
import { portfolioData as data } from '../data/portfolioData';
import { LAST, STOPS, TRAINS, stationName } from './journey';
import Flap from './Flap';
import { useMore } from './scroll';
import { halt } from './timetable';

export const Out = ({ href, className = 'plate', children }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<span className="sr"> (opens in a new tab)</span></a>
);

// The yellow trilingual board that names every station.
const NameBoard = ({ i }) => {
  const [ta, , hi] = STOPS[i].names;
  return (
    <p className="nameboard">
      <span lang="ta">{ta}</span><span lang="hi">{hi}</span><b>{stationName(i)}</b>
    </p>
  );
};

// Carries on in the direction the train is already travelling.
const Depart = ({ i, dir, onRide }) => (
  <button type="button" className="plate go" onClick={() => onRide(i + dir)}>Depart for {stationName(i + dir)}</button>
);

function Ticket({ mood, punched }) {
  const train = TRAINS[mood];
  return (
    <div className="ticket">
      <p className="ticket-head"><span lang="ta">பயணச்சீட்டு</span><span lang="hi">यात्रा टिकट</span><span>Journey ticket</span></p>
      <h1>{data.personal.name}</h1>
      <p>{data.personal.title}</p>
      <dl>
        <div><dt>From</dt><dd>Tiruppur {halt(train.number, 0)[1]}</dd></div>
        <div><dt>To</dt><dd>Chennai Central {halt(train.number, LAST)[0]}</dd></div>
        <div><dt>Train</dt><dd>{train.number} {train.name}</dd></div>
        <div><dt>Stops</dt><dd>{STOPS.length}</dd></div>
      </dl>
      <p className="small">Ride with the button, or scroll to drive the train. Not valid for real travel.</p>
      <span className={punched ? 'punch done' : 'punch'} aria-hidden="true" />
    </div>
  );
}

const About = ({ i }) => (
  <div className="concrete">
    <NameBoard i={i} />
    <h2>{data.personal.intro}</h2>
    <p>{data.personal.subIntro}</p>
  </div>
);

// A reservation chart, pinned up. One numbered row per thing done in the job.
const Job = ({ i, job }) => (
  <>
    <NameBoard i={i} />
    <div className="chart">
      <h2>{job.category}</h2>
      <p className="chart-meta"><span>{job.organization}</span><span>{job.role}</span><span>{job.duration}</span></p>
      <ol>{job.achievements.map((a) => <li key={a}>{a}</li>)}</ol>
    </div>
  </>
);

const BERTHS = ['LB', 'MB', 'UB', 'LB', 'MB', 'UB', 'SL', 'SU'];

// Skill groups are coaches, skills are berths in a sleeper bay of eight.
function Skills({ i }) {
  const { tiers } = data.skills;
  const [open, setOpen] = useState(0);
  return (
    <>
      <NameBoard i={i} />
      <div className="coachplan">
        <h2>Skills, coach by coach</h2>
        <div className="rake" role="group" aria-label="Choose a coach">
          {tiers.map((t, k) => (
            <button type="button" key={t.id} aria-pressed={open === k} onClick={() => setOpen(k)}><b>S{k + 1}</b>{t.label}</button>
          ))}
          <svg viewBox="0 0 70 44" aria-hidden="true"><path d="M2 8h46q6 0 9 6l8 16v6H2z" fill="#e9e6df" /><path d="M2 24h60l2 5H2z" fill="#c4361f" /><path d="M46 12h5l5 9H46z" fill="#16202a" /><g fill="#33373c"><circle cx="13" cy="38" r="4" /><circle cx="23" cy="38" r="4" /><circle cx="44" cy="38" r="4" /><circle cx="54" cy="38" r="4" /></g></svg>
        </div>
        <ul className="bay" key={open} aria-label={`${tiers[open].label} skills`}>
          {tiers[open].items.map((s, k) => (
            <li key={s} className={k > 5 ? 'side' : undefined}><span>{k + 1} {BERTHS[k]}</span>{s}</li>
          ))}
          {BERTHS.slice(tiers[open].items.length).map((b, n) => { // vacant berths complete the bay
            const k = tiers[open].items.length + n;
            return <li key={k} aria-hidden="true" className={k > 5 ? 'vacant side' : 'vacant'}><span>{k + 1} {b}</span></li>;
          })}
        </ul>
        <p className="small">Berths: lower, middle, upper, side lower, side upper.</p>
      </div>
    </>
  );
}

// Projects as trains on a split-flap board. Numbers are the real pull request and issue.
function Projects({ i, active, still }) {
  const [open, setOpen] = useState(0);
  const rows = [data.projects[1], data.projects[0]];
  return (
    <>
      <NameBoard i={i} />
      <div className="flapboard">
        <h2>Projects on the board</h2>
        {rows.map((p, k) => (
          <div key={p.name} className={open === k ? 'train open' : 'train'}>
            <h3>
              <button type="button" aria-expanded={open === k} aria-controls={`project-${k}`} onClick={() => setOpen(open === k ? -1 : k)}>
                <span className="no">{p.statusSource.issue}</span>
                <Flap text={p.name.replace(':', '')} play={active} still={still} />
                <span className={p.badge === 'Merged' ? 'status ok' : 'status'}>{p.badge}</span>
              </button>
            </h3>
            <div id={`project-${k}`} hidden={open !== k}>
              <p>{p.description}</p>
              <p className="tech">{p.technologies.join(', ')}</p>
              <Out href={p.liveUrl}>{p.liveLabel}</Out>
              <Out href={p.githubUrl}>Code</Out>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const Sign = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

const Contact = ({ i }) => (
  <>
    <NameBoard i={i} />
    <div className="wayout">
      <h2>Let’s build something reliable</h2>
      <Out className="sign" href="https://github.com/kabilan-srk"><Sign d="M8 6 2 12l6 6M16 6l6 6-6 6" /><span>GitHub<small>kabilan-srk</small></span></Out>
      <Out className="sign" href={data.personal.resumeUrl}><Sign d="M6 2h9l4 4v16H6zM9 11h7M9 15h7M9 7h3" /><span>Resume<small>On Google Drive</small></span></Out>
      <a className="sign" href="mailto:kabilansrkk@gmail.com"><Sign d="M2 5h20v14H2zM2 6l10 8L22 6" /><span>Email me<small>kabilansrkk@gmail.com</small></span></a>
    </div>
    <p className="small credits">
      A fan-made page, not connected with Indian Railways. Sounds, trimmed: <a href="https://freesound.org/s/403888/">arundasstp</a> and <a href="https://freesound.org/s/737622/">AshruKumarsEye</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), sama66 (CC0). Route from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>.
    </p>
  </>
);

function content(i, props) {
  if (i === 0) return <Ticket {...props} />;
  if (i === 1) return <About i={i} />;
  if (i === 2) return <Job i={i} job={data.experience[1]} />;
  if (i === 3) return <Job i={i} job={data.experience[0]} />;
  if (i === 4) return <Skills i={i} />;
  if (i === LAST) return <Contact i={i} />;
  return <Projects i={i} {...props} />;
}

// The panel for stop `i`. `active` is true while the train stands there. Long content scrolls;
// the buttons underneath always stay in view.
export default function Panel({ i, dir, onRide, ...props }) {
  const [box, { over, more }] = useMore();
  const [punched, setPunched] = useState(false);
  const punch = () => { setPunched(true); setTimeout(() => onRide(1), 450); };
  return (
    <>
      <div className="body" ref={box} data-more={more || undefined} tabIndex={over ? 0 : undefined} role={over ? 'group' : undefined} aria-label={over ? `${stationName(i)}, scrolls` : undefined}>
        {content(i, { ...props, punched })}
      </div>
      <div className="act">
        {i === 0 && <button type="button" className="plate go" onClick={punch}>Punch ticket and depart</button>}
        {i === 0 && <Out href={data.personal.resumeUrl}>Resume</Out>}
        {i > 0 && i < LAST && <Depart i={i} dir={dir} onRide={onRide} />}
        {i === LAST && <button type="button" className="plate go" onClick={() => onRide(LAST - 1)}>Ride back to Arakkonam</button>}
      </div>
    </>
  );
}
