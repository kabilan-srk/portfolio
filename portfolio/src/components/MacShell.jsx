import React, { useEffect, useState } from 'react';
import {
  Wifi, BatteryFull, Search, Lock, ChevronLeft, ChevronRight, PanelLeft, Share, Plus, Copy,
  Folder, FileText, Compass, Terminal as TerminalIcon, Mail, Github,
} from 'lucide-react';
import { formatMenuClock } from '../lib/macClock';
import { buildSearchUrl } from '../lib/searchUrl';

const MENUS = ['Safari', 'File', 'Edit', 'View', 'Go', 'Window', 'Help'];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{formatMenuClock(now)}</span>;
}

// The address bar is a real search box: Enter opens Google in a new tab and the portfolio stays put.
function AddressBar({ url }) {
  const [value, setValue] = useState(url);
  const submit = (e) => {
    e.preventDefault();
    const target = value === url ? null : buildSearchUrl(value);
    if (!target) return;
    window.open(target, '_blank', 'noopener,noreferrer');
    setValue(url);
    e.currentTarget.querySelector('input').blur();
  };
  return (
    <form className="mac-url" onSubmit={submit} role="search">
      <Lock size={12} aria-hidden="true" />
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        onFocus={e => e.target.select()}
        onBlur={() => setValue(v => (v.trim() ? v : url))}
        aria-label="Search Google or enter address"
        spellCheck={false}
        autoComplete="off"
      />
      <button type="submit" aria-label="Search Google" className="mac-url-go"><Search size={13} /></button>
    </form>
  );
}

function DeskIcon({ icon, label, onClick }) {
  return (
    <button type="button" className="mac-desk-icon" onClick={onClick}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function DockItem({ label, bg, onClick, href, open, children }) {
  const props = { className: `mac-dock-item${open ? ' is-open' : ''}`, title: label, 'aria-label': label, style: { background: bg } };
  return href
    ? <a {...props} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">{children}</a>
    : <button type="button" {...props} onClick={onClick}>{children}</button>;
}

// Desktop scene around the page on wide screens; below 1280px the CSS makes every wrapper
// transparent and hides the chrome, so phones and tablets get the plain page.
export default function MacShell({ url, resumeUrl, githubUrl, email, onGoTo, onToggleTerminal, overlay, safariHidden, safariMax, onSafariClose, onSafariMax, onHome, termOpen, children }) {
  return (
    <div className="mac-desktop">
      <div className="mac-menubar">
        <div className="mac-menubar-left">
          <span className="mac-mark">k.</span>
          {MENUS.map((m, i) => <span key={m} className={i === 0 ? 'mac-menu-strong' : undefined}>{m}</span>)}
        </div>
        <div className="mac-menubar-right">
          <BatteryFull size={16} aria-hidden="true" />
          <Wifi size={15} aria-hidden="true" />
          <Search size={14} aria-hidden="true" />
          <Clock />
        </div>
      </div>

      <div className="mac-icons">
        <DeskIcon label="Experience" onClick={() => onGoTo('experience')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Projects" onClick={() => onGoTo('projects')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Skills" onClick={() => onGoTo('skills')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Contact" onClick={() => onGoTo('contact')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <a className="mac-desk-icon" href={resumeUrl} target="_blank" rel="noreferrer">
          <FileText size={56} strokeWidth={1.2} className="mac-file" />
          <span>Resume.pdf</span>
        </a>
      </div>

      <div className={`mac-window${safariHidden ? ' is-min' : ''}${safariMax ? ' is-max' : ''}`} aria-hidden={safariHidden || undefined}>
        <div className="mac-chrome">
          <div className="mac-lights">
            <button type="button" className="mac-light mac-light-close" aria-label="Close window" title="Close" onClick={onSafariClose} />
            <button type="button" className="mac-light mac-light-min" aria-label="Minimise window" title="Minimise" onClick={onSafariClose} />
            <button type="button" className="mac-light mac-light-zoom" aria-label="Maximise window" title="Maximise" onClick={onSafariMax} />
          </div>
          <div className="mac-chrome-btn" aria-hidden="true"><PanelLeft size={16} /></div>
          <div className="mac-chrome-btn" aria-hidden="true"><ChevronLeft size={16} /><ChevronRight size={16} /></div>
          <AddressBar url={url} />
          <div className="mac-chrome-btn" aria-hidden="true"><Share size={15} /></div>
          <div className="mac-chrome-btn" aria-hidden="true"><Plus size={15} /></div>
          <div className="mac-chrome-btn" aria-hidden="true"><Copy size={15} /></div>
        </div>
        <div className="mac-body">
          <div className="mac-scroll">{children}</div>
        </div>
      </div>

      {overlay}

      <nav className="mac-dock" aria-label="Dock">
        <DockItem label="Home" bg="linear-gradient(160deg,#5ac8fa,#0a63d6)" open={!safariHidden} onClick={onHome}><Compass size={26} color="#fff" /></DockItem>
        <DockItem label="Projects" bg="linear-gradient(160deg,#7cd1f7,#2b8fd9)" onClick={() => onGoTo('projects')}><Folder size={26} color="#fff" /></DockItem>
        <DockItem label="Terminal" bg="linear-gradient(160deg,#3a3a3c,#0b0b0c)" open={termOpen} onClick={onToggleTerminal}><TerminalIcon size={26} color="#fff" /></DockItem>
        <DockItem label="Mail" bg="linear-gradient(160deg,#6cc2ff,#1a6fe0)" href={`mailto:${email}`}><Mail size={26} color="#fff" /></DockItem>
        <DockItem label="GitHub" bg="linear-gradient(160deg,#4b5563,#111827)" href={githubUrl}><Github size={26} color="#fff" /></DockItem>
        <DockItem label="Resume" bg="linear-gradient(160deg,#ffb457,#e8590c)" href={resumeUrl}><FileText size={26} color="#fff" /></DockItem>
      </nav>
    </div>
  );
}
