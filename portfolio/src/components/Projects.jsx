import React from 'react';
import { Github, ExternalLink } from 'lucide-react';
import { useIssueStatus, deriveStatus, timeAgo } from '../lib/issueStatus';

const TONES = {
  live: { color: '#15803d', border: 'rgba(22,163,74,0.4)', dot: 'status-dot--live' },
  pending: { color: '#b45309', border: 'rgba(180,83,9,0.4)', dot: '' },
  closed: { color: 'var(--text-muted)', border: 'var(--border)', dot: '' },
};

function StatusBadge({ project }) {
  const { issue } = useIssueStatus(project.statusSource);
  const live = issue ? deriveStatus(issue) : null;
  const label = live?.label || project.badge || 'LIVE';
  const tone = TONES[live?.tone || (project.badge ? 'pending' : 'live')];
  return (
    <span className="status-badge" style={{ color: tone.color, borderColor: tone.border }}>
      <span className={`status-dot ${tone.dot}`} style={{ width: '6px', height: '6px', backgroundColor: tone.dot ? undefined : tone.color }} />
      {label}
    </span>
  );
}

function IssueMeta({ project }) {
  const { issue, error } = useIssueStatus(project.statusSource);
  if (!project.statusSource) return null;
  const { repo, issue: num } = project.statusSource;
  let text = `${repo.split('/')[1]} #${num} · checking...`;
  if (error) text = `${repo.split('/')[1]} #${num} · status unavailable`;
  if (issue) text = `#${num} ${issue.state} · ${issue.comments} comments · updated ${timeAgo(issue.updated_at)}`;
  return <p className="work-meta">{text}</p>;
}

export default function Projects({ projects }) {
  if (!projects || projects.length === 0) return null;

  return (
    <section id="projects" className="section">
      <div className="section-head">
        <h2>Selected work</h2>
        <p>Built in the open, with the live status of each request.</p>
      </div>

      <div className="work-grid">
        {projects.map((project, idx) => (
          <article key={project.name} className={`project-card work-card${idx === 0 ? ' featured' : ''}`}>
            <div className="work-body">
              <div className="work-copy">
                <div className="work-card-head">
                  <span className="work-num">{String(idx + 1).padStart(2, '0')}</span>
                  {project.category && <span className="work-cat">{project.category}</span>}
                </div>
                {project.thumbnail && <img className="work-thumb" src={project.thumbnail} alt={project.name} />}
                <h3>{project.name}</h3>
                <p className="work-desc">{project.description}</p>
              </div>

              <div className="work-panel">
                <div>
                  <p className="work-panel-label">Status</p>
                  <StatusBadge project={project} />
                  <IssueMeta project={project} />
                </div>
                <div>
                  <p className="work-panel-label">Built with</p>
                  <div className="chips">
                    {project.technologies.map(t => <span key={t} className="chip">{t}</span>)}
                  </div>
                </div>
                <div className="work-actions">
                  <a className="btn btn-solid" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={15} /> {project.liveLabel || 'Open'}
                  </a>
                  <a className="btn btn-outline" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Github size={15} /> Code
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
