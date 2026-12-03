import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { resumeEmbedUrl } from '../lib/resumeEmbed';

// The resume opens in a Preview-style window on the page instead of a new tab.
export default function ResumeViewer({ url, onClose }) {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={`resume-win${maximized ? ' is-max' : ''}`} role="dialog" aria-label="Resume">
      <div className="resume-bar">
        <div className="resume-lights">
          <button type="button" className="resume-light resume-close" aria-label="Close resume" title="Close" onClick={onClose} />
          <button type="button" className="resume-light resume-min" aria-label="Close resume" title="Minimise" onClick={onClose} />
          <button type="button" className="resume-light resume-zoom" aria-label="Maximise resume" title="Maximise" onClick={() => setMaximized(m => !m)} />
        </div>
        <span className="resume-title">Resume.pdf</span>
        <a className="resume-open" href={url} target="_blank" rel="noreferrer"><ExternalLink size={13} /> New tab</a>
        <button type="button" className="resume-x" aria-label="Close resume" onClick={onClose}>Close</button>
      </div>
      <iframe className="resume-frame" title="Resume" src={resumeEmbedUrl(url)} />
    </div>
  );
}
