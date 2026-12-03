// src/hooks/useScrollSpy.js
import { useState, useEffect } from 'react';
import { SECTIONS } from '../lib/sections';

const SECTION_IDS = SECTIONS.map(s => s.id);

// Active section = the one with the most pixels inside the viewport (works for side-by-side bento panels).
export function useScrollSpy() {
  const [activeSection, setActiveSection] = useState(SECTION_IDS[0]);

  useEffect(() => {
    const handleScroll = () => {
      // On wide screens the page scrolls inside the Safari window, not the browser viewport.
      const box = document.querySelector('.mac-scroll');
      const inWindow = box && getComputedStyle(box).overflowY === 'auto';
      const top = inWindow ? box.getBoundingClientRect().top : 0;
      const bottom = inWindow ? box.getBoundingClientRect().bottom : window.innerHeight;
      let best = null;
      let bestVisible = 0;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const visible = Math.min(r.bottom, bottom) - Math.max(r.top, top);
        if (visible > bestVisible) { best = id; bestVisible = visible; }
      }
      if (best) setActiveSection(best);
    };
    handleScroll();
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => document.removeEventListener('scroll', handleScroll, { capture: true });
  }, []);

  return activeSection;
}
