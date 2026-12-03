import React, { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { useIssueStatus } from '../lib/issueStatus';
import { buildBootLines } from '../lib/bootLines';

const LINE_MS = 450;
const MAX_MS = 2200;

export default function Boot({ onDone }) {
  const { issue, error } = useIssueStatus(portfolioData.projects[0]?.statusSource);
  const lines = buildBootLines({ issue, issueError: error });
  const [shown, setShown] = useState(1);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  useEffect(() => {
    const step = setInterval(() => setShown(n => Math.min(n + 1, lines.length)), LINE_MS);
    const cap = setTimeout(finish, MAX_MS);
    window.addEventListener('keydown', finish);
    return () => {
      clearInterval(step);
      clearTimeout(cap);
      window.removeEventListener('keydown', finish);
    };
    // finish is stable for the lifetime of this component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="boot" onClick={finish} role="status" aria-label="Loading">
      <div className="boot-mark">k.</div>
      <div className="boot-bar"><div className="boot-bar-fill" /></div>
      <div className="boot-line">{lines[Math.min(shown, lines.length) - 1]}</div>
      <div className="boot-skip">Click or press any key to skip</div>
    </div>
  );
}
