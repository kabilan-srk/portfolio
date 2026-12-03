import React, { useState, useEffect, useRef } from 'react';
import { TerminalIcon, Menu, X } from 'lucide-react';
import { SECTIONS } from '../lib/sections';

const pretty = (label) => label.charAt(0) + label.slice(1).toLowerCase();

export default function Navigation({ activeSection, scrollToSection, name, onToggleTerminal }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const go = (id) => { scrollToSection(id); setOpen(false); };
  const first = name.split(' ')[0].toLowerCase();

  return (
    <nav className="site-nav" aria-label="Main">
      <div className="nav-pill">
        <a className="nav-brand" href="#home" onClick={(e) => { e.preventDefault(); go('home'); }}>
          <span>{first}<span style={{ color: 'var(--accent)' }}>.</span>srk</span>
          <span className="nav-status"><span className="status-dot status-dot--live" />online</span>
        </a>
      </div>

      <div className="nav-pill nav-links">
        {SECTIONS.map(({ label, id }) => (
          <button
            key={id}
            data-nav-item="true"
            className="nav-link"
            aria-current={activeSection === id ? 'true' : undefined}
            onClick={() => go(id)}
          >
            {pretty(label)}
          </button>
        ))}
        <button className="nav-terminal" onClick={onToggleTerminal} title="Open terminal (Ctrl+`)">
          <TerminalIcon size={13} />&gt;_
        </button>
      </div>

      <div className="nav-menu-wrap" ref={menuRef}>
        <button
          className="nav-menu-btn"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
        {open && (
          <div className="nav-dropdown">
            {SECTIONS.map(({ label, id }) => (
              <button
                key={id}
                className="nav-link"
                aria-current={activeSection === id ? 'true' : undefined}
                onClick={() => go(id)}
              >
                {pretty(label)}
              </button>
            ))}
            <button className="nav-terminal" style={{ marginLeft: 0, justifyContent: 'center' }}
              onClick={() => { onToggleTerminal(); setOpen(false); }}>
              <TerminalIcon size={13} />&gt;_ terminal
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
