import React from 'react';

export default function Experience({ experience }) {
  return (
    <section id="experience" className="section">
      <div className="section-head">
        <h2>Experience</h2>
        <p>Where I work and what the work looks like day to day.</p>
      </div>

      <ol className="timeline">
        {experience.map((exp) => {
          const isActive = exp.duration.toLowerCase().includes('present');
          return (
            <li key={`${exp.organization}-${exp.duration}`} className="timeline-item">
              <span className={`timeline-dot${isActive ? ' active' : ''}`} />
              <div className="experience-card role-card">
                <div className="role-top">
                  <div>
                    <h3>{exp.organization}</h3>
                    <p className="role-title">{exp.category}</p>
                    <p className="role-meta">{exp.role} · {exp.duration}</p>
                  </div>
                  {isActive && (
                    <span className="status-badge" style={{ color: '#15803d', borderColor: 'rgba(22,163,74,0.4)' }}>
                      <span className="status-dot status-dot--live" style={{ width: '6px', height: '6px' }} />
                      Active
                    </span>
                  )}
                </div>
                <ul className="role-points">
                  {exp.achievements.map((a) => <li key={a}>{a}</li>)}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
