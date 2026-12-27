import { useEffect, useState } from 'react';

const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// Split-flap text: each letter turns through the drum before it settles, left to right.
export default function Flap({ text, play = true, still = false }) {
  const full = text.toUpperCase();
  const [step, setStep] = useState(still ? Infinity : 0);

  useEffect(() => {
    if (still) return undefined;
    if (!play) { setStep(0); return undefined; }
    let n = 0;
    const timer = setInterval(() => {
      setStep(++n);
      if (n > full.length + 8) clearInterval(timer);
    }, 45);
    return () => clearInterval(timer);
  }, [play, still, full]);

  // words stay whole when the line wraps
  let at = 0;
  return (
    <span className="flap">
      <span className="sr">{text}</span>
      {full.split(' ').map((word, w) => (
        <span className="word" aria-hidden="true" key={w}>
          {[...word].map((ch) => {
            const i = at++;
            const settled = step >= i + 6;
            const face = settled ? ch : DRUM[(i * 7 + step * 5) % DRUM.length];
            return <span key={i} className={settled ? undefined : 'turning'}>{face}</span>;
          })}
        </span>
      ))}
    </span>
  );
}
