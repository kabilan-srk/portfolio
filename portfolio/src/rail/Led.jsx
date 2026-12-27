import { useEffect, useRef } from 'react';

const CELL = 2; // css pixels per LED
const ROWS = 17;
const FONT = '"Helvetica Neue", Arial, "Tamil Sangam MN", "Noto Sans Tamil", "Nirmala UI", "Devanagari Sangam MN", "Noto Sans Devanagari", sans-serif';

// One line of an LED train board. Text is drawn tiny, one canvas pixel per LED, then
// scaled up behind a dot mask in the stylesheet. Long text scrolls. New text wipes in.
// Decorative: the caller provides the same words for screen readers.
export default function Led({ text, color = '#ffb52e', align = 'left', still = false }) {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const g = el.getContext?.('2d', { willReadFrequently: true });
    if (!g) return undefined;
    const [r, gr, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    let shift = 0, reveal = still ? 1e4 : 0, width = 0, timer;

    function draw() {
      const cols = Math.max(1, Math.floor(el.clientWidth / CELL));
      if (el.width !== cols || el.height !== ROWS) { el.width = cols; el.height = ROWS; }
      g.clearRect(0, 0, cols, ROWS);
      g.font = `600 13px ${FONT}`;
      g.textBaseline = 'middle';
      g.fillStyle = '#fff';
      width = g.measureText(text).width;
      const fits = width <= cols;
      const x = !fits ? (still ? 0 : -shift) : align === 'right' ? cols - width : align === 'center' ? (cols - width) / 2 : 0;
      if (!fits && still) g.fillText(text, 0, 9, cols); // squeeze rather than scroll
      else {
        g.fillText(text, x, 9);
        if (!fits) g.fillText(text, x + width + 40, 9);
      }
      const image = g.getImageData(0, 0, cols, ROWS); // each LED is either on or off
      for (let i = 0; i < image.data.length; i += 4) {
        const on = image.data[i + 3] > 135 && (i / 4) % cols < reveal;
        image.data[i] = r; image.data[i + 1] = gr; image.data[i + 2] = b; image.data[i + 3] = on ? 255 : 0;
      }
      g.putImageData(image, 0, 0);
      return fits;
    }
    function tick() {
      reveal += 14;
      const fits = draw();
      if (!fits && !still && reveal > el.width + 300) shift = (shift + 1) % (width + 40); // pause, then scroll
      if (reveal < el.width || (!fits && !still)) timer = setTimeout(tick, 30);
    }
    tick();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => draw());
    watch?.observe(el);
    return () => { clearTimeout(timer); watch?.disconnect(); };
  }, [text, color, align, still]);

  return <span className="led" aria-hidden="true"><canvas ref={canvas} /></span>;
}
