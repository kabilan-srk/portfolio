import { useEffect, useRef, useState } from 'react';

// Tells whether a scrolling box has more to show below, so the page can say so.
export function useMore() {
  const ref = useRef(null);
  const [state, setState] = useState({ over: false, more: false });
  useEffect(() => {
    const el = ref.current;
    const check = () => {
      const over = el.scrollHeight > el.clientHeight + 2;
      const more = over && el.scrollTop + el.clientHeight < el.scrollHeight - 6;
      setState((s) => (s.over === over && s.more === more ? s : { over, more }));
    };
    check();
    el.addEventListener('scroll', check, { passive: true });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    watch?.observe(el);
    for (const child of el.children) watch?.observe(child);
    return () => { el.removeEventListener('scroll', check); watch?.disconnect(); };
  }, []);
  return [ref, state];
}
