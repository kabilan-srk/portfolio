import React, { useEffect, useRef, useState } from 'react';
import {
  Wifi, WifiOff, BatteryFull, Search, Lock, ChevronLeft, ChevronRight, PanelLeft, Share, Plus, Copy,
  Folder, FileText,
} from 'lucide-react';
import { formatMenuClock } from '../lib/macClock';
import MenuBar from './MenuBar';
import SectionThumb from './SectionThumb';
import { SECTIONS } from '../lib/sections';
import { buildSearchUrl } from '../lib/searchUrl';
import { HomeIcon, ProjectsIcon, TerminalTileIcon, MailIcon, GithubTileIcon, ResumeIcon } from './DockIcons';


function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{formatMenuClock(now)}</span>;
}

// The address bar is a real search box: Enter opens Google in a new tab and the portfolio stays put.
function AddressBar({ url, focusKey }) {
  const [value, setValue] = useState(url);
  const inputRef = useRef(null);
  useEffect(() => {
    if (!focusKey) return;
    setValue('');
    inputRef.current?.focus();
  }, [focusKey]);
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
        ref={inputRef}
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

const DOCK_BASE = 54;
const DOCK_GAP = 8;
const DOCK_MAX_SCALE = 1.75;
const DOCK_SIGMA = 62;

// macOS-style dock: icons grow with a smooth falloff around the pointer and push their neighbours apart.
function Dock({ items }) {
  const ref = useRef(null);
  const [pointerX, setPointerX] = useState(null);
  const [bounceKey, setBounceKey] = useState(null);

  const scaleFor = (i) => {
    if (pointerX === null) return 1;
    const restOffset = (i - (items.length - 1) / 2) * (DOCK_BASE + DOCK_GAP);
    const d = pointerX - restOffset;
    return 1 + (DOCK_MAX_SCALE - 1) * Math.exp(-(d * d) / (2 * DOCK_SIGMA * DOCK_SIGMA));
  };

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    setPointerX(e.clientX - (r.left + r.width / 2));
  };

  const activate = (item) => {
    setBounceKey(item.label);
    setTimeout(() => setBounceKey(k => (k === item.label ? null : k)), 800);
    item.onClick?.();
  };

  return (
    <nav ref={ref} className={`mac-dock${pointerX === null ? '' : ' is-hover'}`} aria-label="Dock" onMouseMove={onMove} onMouseLeave={() => setPointerX(null)}>
      {items.map((item, i) => {
        const size = DOCK_BASE * scaleFor(i);
        const cls = `mac-dock-item${item.open ? ' is-open' : ''}${bounceKey === item.label ? ' is-bounce' : ''}`;
        const common = { className: cls, 'data-label': item.label, 'aria-label': item.label, style: { width: size, height: size } };
        return item.href
          ? <a key={item.label} {...common} href={item.href} target={item.href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer" onClick={() => activate({ label: item.label })}>{item.icon}</a>
          : <button key={item.label} type="button" {...common} onClick={() => activate(item)}>{item.icon}</button>;
      })}
    </nav>
  );
}

// Desktop scene around the page on wide screens; below 1280px the CSS makes every wrapper
// transparent and hides the chrome, so phones and tablets get the plain page.
export default function MacShell({ url, onOpenResume, githubUrl, email, onGoTo, onShare, onOpenPalette, onCopyEmail, activeSection, canBack, canForward, onBack, onForward, onToggleTerminal, overlay, safariHidden, safariMax, onSafariClose, onSafariMax, onHome, termOpen, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const [battery, setBattery] = useState(null);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, []);

  useEffect(() => {
    let alive = true;
    navigator.getBattery?.().then(b => { if (alive) setBattery(Math.round(b.level * 100)); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const goBackEntry = { label: 'Back', onClick: onBack, disabled: !canBack };
  const goForwardEntry = { label: 'Forward', onClick: onForward, disabled: !canForward };
  const menus = [
    { label: 'k.', mark: true, items: [
      { label: 'About Kabilan SRK', onClick: () => onGoTo('home') },
      { label: 'Open Resume', onClick: onOpenResume },
      { label: 'Contact', onClick: () => onGoTo('contact') },
      'sep',
      { label: 'Command Palette', shortcut: 'Ctrl K', onClick: onOpenPalette },
    ] },
    { label: 'Safari', strong: true, items: [
      { label: 'Hide Safari', onClick: onSafariClose },
      { label: 'Show Terminal', shortcut: 'Ctrl `', onClick: onToggleTerminal },
    ] },
    { label: 'File', items: [
      { label: 'New Tab', onClick: () => setSearchKey(k => k + 1) },
      { label: 'Open Resume', onClick: onOpenResume },
      { label: 'Copy Link', onClick: onShare },
      'sep',
      { label: 'Close Window', onClick: onSafariClose },
    ] },
    { label: 'Edit', items: [{ label: 'Copy Email Address', onClick: onCopyEmail }] },
    { label: 'View', items: [
      { label: sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar', onClick: () => setSidebarOpen(o => !o) },
      { label: 'Show Tab Overview', onClick: () => setOverviewOpen(true) },
      'sep',
      { label: safariMax ? 'Exit Full Size' : 'Enter Full Size', onClick: onSafariMax },
    ] },
    { label: 'Go', items: [
      goBackEntry,
      goForwardEntry,
      'sep',
      ...SECTIONS.map(s => ({ label: s.label.charAt(0) + s.label.slice(1).toLowerCase(), onClick: () => onGoTo(s.id) })),
    ] },
    { label: 'Window', items: [
      { label: 'Minimise', onClick: onSafariClose },
      { label: safariMax ? 'Restore' : 'Zoom', onClick: onSafariMax },
      'sep',
      { label: 'Terminal', onClick: onToggleTerminal },
    ] },
    { label: 'Help', items: [
      { label: 'Search', shortcut: 'Ctrl K', onClick: onOpenPalette },
      { label: 'Open Terminal', shortcut: 'Ctrl `', onClick: onToggleTerminal },
    ] },
  ];

  useEffect(() => {
    if (!overviewOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOverviewOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overviewOpen]);
  return (
    <div className="mac-desktop">
      <MenuBar menus={menus}>
        <span title={battery === null ? 'Battery' : `Battery ${battery}%`}><BatteryFull size={16} aria-hidden="true" /></span>
        <span title={online ? 'Wi-Fi: connected' : 'Wi-Fi: offline'}>{online ? <Wifi size={15} aria-hidden="true" /> : <WifiOff size={15} aria-hidden="true" />}</span>
        <button type="button" className="mac-bar-btn" aria-label="Search (command palette)" title="Search" onClick={onOpenPalette}><Search size={14} aria-hidden="true" /></button>
        <Clock />
      </MenuBar>

      <div className="mac-icons">
        <DeskIcon label="Experience" onClick={() => onGoTo('experience')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Projects" onClick={() => onGoTo('projects')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Skills" onClick={() => onGoTo('skills')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Contact" onClick={() => onGoTo('contact')} icon={<Folder size={56} strokeWidth={1.4} />} />
        <DeskIcon label="Resume.pdf" onClick={onOpenResume} icon={<FileText size={56} strokeWidth={1.2} className="mac-file" />} />
      </div>

      <div className={`mac-window${safariHidden ? ' is-min' : ''}${safariMax ? ' is-max' : ''}`} aria-hidden={safariHidden || undefined}>
        <div className="mac-chrome">
          <div className="mac-lights">
            <button type="button" className="mac-light mac-light-close" aria-label="Close window" title="Close" onClick={onSafariClose} />
            <button type="button" className="mac-light mac-light-min" aria-label="Minimise window" title="Minimise" onClick={onSafariClose} />
            <button type="button" className="mac-light mac-light-zoom" aria-label="Maximise window" title="Maximise" onClick={onSafariMax} />
          </div>
          <div className="mac-chrome-btn">
            <button type="button" className="mac-nav-btn" aria-label="Toggle sidebar" aria-pressed={sidebarOpen} title="Show sidebar" onClick={() => setSidebarOpen(o => !o)}><PanelLeft size={16} /></button>
          </div>
          <div className="mac-chrome-btn">
            <button type="button" className="mac-nav-btn" aria-label="Back" title="Back" disabled={!canBack} onClick={onBack}><ChevronLeft size={16} /></button>
            <button type="button" className="mac-nav-btn" aria-label="Forward" title="Forward" disabled={!canForward} onClick={onForward}><ChevronRight size={16} /></button>
          </div>
          <AddressBar url={url} focusKey={searchKey} />
          <div className="mac-chrome-btn"><button type="button" className="mac-nav-btn" aria-label="Share" title="Copy link" onClick={onShare}><Share size={15} /></button></div>
          <div className="mac-chrome-btn"><button type="button" className="mac-nav-btn" aria-label="New tab" title="New tab: search Google" onClick={() => setSearchKey(k => k + 1)}><Plus size={15} /></button></div>
          <div className="mac-chrome-btn"><button type="button" className="mac-nav-btn" aria-label="Show tab overview" aria-pressed={overviewOpen} title="Show tab overview" onClick={() => setOverviewOpen(o => !o)}><Copy size={15} /></button></div>
        </div>
        <div className="mac-body">
          <div className="mac-scroll">{children}</div>
          {overviewOpen && (
            <div className="mac-overview" role="dialog" aria-label="Tab overview" onClick={() => setOverviewOpen(false)}>
              <div className="mac-overview-grid" onClick={e => e.stopPropagation()}>
                {SECTIONS.map((s, i) => (
                  <button key={s.id} type="button" className={`mac-overview-card${activeSection === s.id ? ' is-active' : ''}`}
                    onClick={() => { onGoTo(s.id); setOverviewOpen(false); }}>
                    <SectionThumb sectionId={s.id} />
                    <span className="mac-overview-name"><span className="mac-overview-num">{String(i + 1).padStart(2, '0')}</span> {s.label.charAt(0) + s.label.slice(1).toLowerCase()}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <aside className={`mac-side${sidebarOpen ? ' is-open' : ''}`} aria-label="Sidebar" aria-hidden={!sidebarOpen || undefined} inert={!sidebarOpen || undefined}>
            <p className="mac-side-head">Sections</p>
            {SECTIONS.map(s => (
              <button key={s.id} type="button" className={`mac-side-item${activeSection === s.id ? ' is-active' : ''}`} onClick={() => onGoTo(s.id)}>
                {s.label.charAt(0) + s.label.slice(1).toLowerCase()}
              </button>
            ))}
            <p className="mac-side-head">Links</p>
            <button type="button" className="mac-side-item" onClick={onOpenResume}>Resume</button>
            <a className="mac-side-item" href={githubUrl} target="_blank" rel="noreferrer">GitHub</a>
            <a className="mac-side-item" href={`mailto:${email}`}>Email</a>
          </aside>
        </div>
      </div>

      {overlay}

      <Dock
        items={[
          { label: 'Home', icon: <HomeIcon />, open: !safariHidden, onClick: onHome },
          { label: 'Projects', icon: <ProjectsIcon />, onClick: () => onGoTo('projects') },
          { label: 'Terminal', icon: <TerminalTileIcon />, open: termOpen, onClick: onToggleTerminal },
          { label: 'Mail', icon: <MailIcon />, href: `mailto:${email}` },
          { label: 'GitHub', icon: <GithubTileIcon />, href: githubUrl },
          { label: 'Resume', icon: <ResumeIcon />, onClick: onOpenResume },
        ]}
      />
    </div>
  );
}
