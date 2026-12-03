// Browser-style back/forward over the sections the visitor navigated to.
export const createHistory = (start) => ({ entries: [start], index: 0 });
export const current = (h) => h.entries[h.index];
export const canBack = (h) => h.index > 0;
export const canForward = (h) => h.index < h.entries.length - 1;

export function visit(h, id) {
  if (current(h) === id) return h;
  return { entries: [...h.entries.slice(0, h.index + 1), id], index: h.index + 1 };
}
export const back = (h) => (canBack(h) ? { ...h, index: h.index - 1 } : h);
export const forward = (h) => (canForward(h) ? { ...h, index: h.index + 1 } : h);
