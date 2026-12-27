import React, { useState } from 'react';
import { Download, TerminalIcon, TrainFront, ArrowDown } from 'lucide-react';
import DotField from './DotField';
import { TRAIN_URL } from '../lib/train';

const capitalize = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export default function Home({ personal, onOpenTerminal, onOpenResume }) {
  const [reducedMotion] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  );
  const [first, ...rest] = personal.name.split(' ');

  return (
    <section id="home" className="hero">
      <DotField reducedMotion={reducedMotion} />

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-role">{personal.title}</p>

          <h1 className="hero-name">
            <span className="hero-line hero-line-1">{capitalize(first)}</span>
            <span className="hero-line hero-line-2">
              {rest.join(' ')}<span className="hero-dot">.</span>
            </span>
          </h1>

          <div className="hero-line hero-line-3">
            <p className="hero-intro">{personal.intro}</p>
            <p className="hero-sub">{personal.subIntro}</p>
          </div>

          <div className="hero-actions">
            <a
              className="btn btn-solid"
              href={personal.resumeUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => {
                if (!onOpenResume || e.metaKey || e.ctrlKey || e.shiftKey) return; // modified click keeps the new-tab behaviour
                e.preventDefault();
                onOpenResume();
              }}
            >
              <Download size={16} /> Resume
            </a>
            <a className="btn btn-outline" href="#contact">
              Contact <ArrowDown size={15} />
            </a>
            <button className="btn btn-text" onClick={onOpenTerminal}>
              <TerminalIcon size={15} /> Terminal
            </button>
            <a className="btn btn-text" href={TRAIN_URL}>
              <TrainFront size={15} /> Train journey
            </a>
          </div>
        </div>

        <figure className="hero-card">
          <div className="hero-card-top">
            <span>Profile</span>
            <span>kabilan.srk</span>
          </div>
          <img src={personal.headshot} alt={`Portrait of ${capitalize(first)} ${rest.join(' ')}`} />
          <figcaption>
            <span className="status-dot status-dot--live" />
            Associate SRE at Kissflow
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
