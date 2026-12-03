import React, { useEffect, useRef, useState } from 'react';

// menus: [{ label, strong?, items: [{ label, onClick, shortcut?, disabled? } | 'sep'] }]
export default function MenuBar({ menus, children }) {
  const [openIdx, setOpenIdx] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (openIdx === null) return undefined;
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpenIdx(null); };
    const onKey = (e) => { if (e.key === 'Escape') setOpenIdx(null); };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [openIdx]);

  return (
    <div className="mac-menubar" ref={rootRef}>
      <div className="mac-menubar-left">
        {menus.map((m, i) => (
          <div key={m.label} className="mac-menu">
            <button
              type="button"
              className={`mac-menu-btn${m.mark ? ' mac-mark' : ''}${m.strong ? ' mac-menu-strong' : ''}${openIdx === i ? ' is-open' : ''}`}
              aria-haspopup="menu"
              aria-expanded={openIdx === i}
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              onMouseEnter={() => { if (openIdx !== null) setOpenIdx(i); }}
            >
              {m.label}
            </button>
            {openIdx === i && (
              <div className="mac-menu-list" role="menu">
                {m.items.map((it, j) => it === 'sep'
                  ? <hr key={j} className="mac-menu-sep" />
                  : (
                    <button
                      key={it.label}
                      type="button"
                      role="menuitem"
                      className="mac-menu-item"
                      disabled={it.disabled}
                      onClick={() => { setOpenIdx(null); it.onClick?.(); }}
                    >
                      <span>{it.label}</span>
                      {it.shortcut && <span className="mac-menu-key">{it.shortcut}</span>}
                    </button>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mac-menubar-right">{children}</div>
    </div>
  );
}
