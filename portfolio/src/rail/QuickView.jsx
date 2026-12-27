import { useEffect, useRef } from 'react';
import { portfolioData as data } from '../data/portfolioData';
import { Out } from './Panels';

// Everything on one page, for a visitor in a hurry. It is also what gets printed.
export default function QuickView({ open, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) el.showModal?.();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog className="quick" ref={dialog} onClose={onClose} onClick={(e) => { if (e.target === dialog.current) onClose(); }} aria-labelledby="quick-name">
      <div className="sheet">
        <button type="button" className="close" onClick={onClose}>Close</button>
        <h2 id="quick-name">{data.personal.name}</h2>
        <p className="lead">{data.personal.title}. {data.personal.intro}</p>
        <p className="ways">
          <Out className="" href={data.personal.resumeUrl}>Resume</Out>
          <a href="mailto:kabilansrkk@gmail.com">kabilansrkk@gmail.com</a>
          <Out className="" href="https://github.com/kabilan-srk">github.com/kabilan-srk</Out>
          <a className="screen" href="/">Main site</a>
        </p>
        <h3>Experience</h3>
        {data.experience.map((job) => (
          <section key={job.organization}>
            <h4>{job.category}, {job.organization}</h4>
            <p className="meta">{job.role}, {job.duration}</p>
            <ul>{job.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
          </section>
        ))}
        <h3>Projects</h3>
        {[data.projects[1], data.projects[0]].map((p) => (
          <section key={p.name}>
            <h4>{p.name}</h4>
            <p className="meta">{p.badge}. {p.technologies.join(', ')}</p>
            <p>{p.description} <Out className="" href={p.liveUrl}>{p.liveLabel}</Out></p>
          </section>
        ))}
        <h3>Skills</h3>
        <dl>{data.skills.tiers.map((t) => <div key={t.id}><dt>{t.label}</dt><dd>{t.items.join(', ')}</dd></div>)}</dl>
      </div>
    </dialog>
  );
}
