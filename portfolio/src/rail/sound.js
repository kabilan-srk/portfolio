// Recorded sounds (see assets/CREDITS.md). Nothing loads until the visitor asks.
import depart from './assets/depart.mp3?url';
import horn from './assets/horn.mp3?url';
import ride from './assets/ride.mp3?url';
import station from './assets/station.mp3?url';

const FILES = { depart, horn, ride, station };

function level(buffer) {
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) for (const s of buffer.getChannelData(c)) peak = Math.max(peak, Math.abs(s));
  const gain = Math.min(150, 0.7 / (peak || 1));
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] *= gain;
  }
  return buffer;
}

export function createSound() {
  const ac = new AudioContext();
  const master = ac.createGain(); // everything except the horn button
  master.gain.value = 0;
  master.connect(ac.destination);
  // from inside the coach, the wheels sound duller than from the lineside
  const walls = ac.createBiquadFilter();
  walls.type = 'lowpass';
  walls.frequency.value = 12000;
  walls.connect(master);
  const loading = {};
  // Each file loads once, the first time it is needed.
  const load = (name) => (loading[name] ??= fetch(FILES[name])
    .then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.arrayBuffer(); })
    .then((data) => ac.decodeAudioData(data))
    .then(level)
    .catch((err) => { delete loading[name]; throw err; }));

  const start = (buffer, volume, { loop = false, to = master } = {}) => {
    const source = ac.createBufferSource();
    const gain = ac.createGain();
    source.buffer = buffer;
    source.loop = loop;
    gain.gain.value = volume;
    source.connect(gain).connect(to);
    source.start();
    return { source, gain };
  };
  let loops = null, departure = null, armed = true, on = false, blowing = null;

  // Three falling notes, like the chime before a platform announcement.
  function chime() {
    if (!on) return;
    [659, 523, 392].forEach((freq, i) => {
      const at = ac.currentTime + i * 0.42;
      const osc = ac.createOscillator(), gain = ac.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.16, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
      osc.connect(gain).connect(master);
      osc.start(at);
      osc.stop(at + 1.2);
    });
  }

  return {
    chime,
    async set(next) {
      await ac.resume();
      if (next && !loops) {
        const [rolling, platform, leaving] = await Promise.all(['ride', 'station', 'depart'].map(load));
        loops = { rolling: start(rolling, 0, { loop: true, to: walls }), platform: start(platform, 0, { loop: true }) };
        departure = leaving;
      }
      on = next;
      master.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.1);
    },
    // Works even with the background sound off, because the visitor asked for it.
    async horn() {
      await ac.resume();
      const buffer = await load('horn');
      blowing?.source.stop();
      blowing = start(buffer, 0.8, { to: ac.destination });
    },
    // `passing` is how close a train on the other line is, 0..1
    update(p, speed, passing = 0, inside = false) {
      if (!loops) return;
      const { rolling, platform } = loops;
      const v = Math.min(1, speed / 28);
      const now = ac.currentTime;
      rolling.gain.gain.setTargetAtTime(Math.max(v, passing * 0.7), now, 0.35);
      walls.frequency.setTargetAtTime(inside ? 1100 + passing * 5000 : 12000, now, 0.12);
      rolling.source.playbackRate.setTargetAtTime(0.85 + v * 0.3, now, 0.5);
      platform.gain.gain.setTargetAtTime(speed < 1 ? 0.6 : 0, now, 0.6);
      const f = p - Math.floor(p);
      if (armed && ((f > 0.06 && f < 0.2) || (f > 0.8 && f < 0.94)) && speed > 1) { armed = false; start(departure, 0.5); }
      if (f > 0.3 && f < 0.7) armed = true;
    },
    close() { ac.close(); },
  };
}
