import React, { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff, Battery, BatteryLow, BatteryMedium, BatteryFull, BatteryCharging } from 'lucide-react';
import { formatMenuClock } from '../lib/macClock';
import { monthGrid } from '../lib/calendar';
import { probeNetwork } from '../lib/netProbe';
import { portfolioData } from '../data/portfolioData';

function Popover({ label, trigger, onOpen, children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (open) onOpen?.(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className="mac-status" ref={ref}>
      <button type="button" className={`mac-bar-btn${open ? ' is-open' : ''}`} aria-label={label} aria-expanded={open} onClick={() => setOpen(o => !o)}>{trigger}</button>
      {open && <div className="mac-pop" role="dialog" aria-label={label}>{children}</div>}
    </div>
  );
}

export function BatteryStatus() {
  const [b, setB] = useState(null); // null = unsupported or not read yet
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    if (!navigator.getBattery) { setSupported(false); return undefined; }
    let battery; let alive = true;
    const read = () => alive && setB({ level: Math.round(battery.level * 100), charging: battery.charging });
    navigator.getBattery().then(bt => {
      battery = bt; read();
      bt.addEventListener('levelchange', read);
      bt.addEventListener('chargingchange', read);
    }).catch(() => setSupported(false));
    return () => {
      alive = false;
      if (battery) { battery.removeEventListener('levelchange', read); battery.removeEventListener('chargingchange', read); }
    };
  }, []);

  let Icon = Battery;
  if (b) Icon = b.charging ? BatteryCharging : b.level > 66 ? BatteryFull : b.level > 25 ? BatteryMedium : BatteryLow;
  return (
    <Popover label="Battery" trigger={<><Icon size={17} aria-hidden="true" />{b && <span className="mac-bar-text">{b.level}%</span>}</>}>
      <p className="mac-pop-title">Battery</p>
      {b ? (
        <>
          <p className="mac-pop-big">{b.level}%</p>
          <p className="mac-pop-row"><span>Power Source</span><span>{b.charging ? 'Power Adapter' : 'Battery'}</span></p>
          <p className="mac-pop-row"><span>Status</span><span>{b.charging ? 'Charging' : 'Discharging'}</span></p>
        </>
      ) : (
        <p className="mac-pop-note">{supported ? 'Reading battery…' : "This browser doesn't share battery status with web pages."}</p>
      )}
    </Popover>
  );
}

export function WifiStatus() {
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const [probe, setProbe] = useState({ running: false, result: null });

  const measure = async () => {
    setProbe(p => ({ ...p, running: true }));
    const result = await probeNetwork({ pingUrl: window.location.pathname, downloadUrl: portfolioData.personal.headshot });
    setProbe({ running: false, result });
  };

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, []);

  const { running, result } = probe;
  const connected = online && (result ? result.reachable : true);
  return (
    <Popover label="Wi-Fi" onOpen={measure} trigger={connected ? <Wifi size={16} aria-hidden="true" /> : <WifiOff size={16} aria-hidden="true" />}>
      <p className="mac-pop-title">Network</p>
      <p className="mac-pop-big">{running && !result ? 'Measuring…' : connected ? 'Connected' : 'Offline'}</p>
      {connected && result && (
        <>
          <p className="mac-pop-row"><span>Latency</span><span>{result.latencyMs} ms</span></p>
          <p className="mac-pop-row"><span>Download</span><span>{result.mbps === null ? '–' : `${result.mbps.toFixed(1)} Mbps`}</span></p>
          <p className="mac-pop-note">Measured just now between this page and the site's server.</p>
        </>
      )}
      {!connected && !running && <p className="mac-pop-note">Can't reach the site. This page keeps working; the contact form and live status need a connection.</p>}
      <button type="button" className="mac-pop-btn" disabled={running} onClick={measure}>{running ? 'Testing…' : 'Test again'}</button>
    </Popover>
  );
}

export function ClockStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);
  const y = now.getFullYear(); const m = now.getMonth();
  return (
    <Popover label="Date and time" trigger={<span>{formatMenuClock(now)}</span>}>
      <p className="mac-pop-title">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <p className="mac-pop-big">{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: undefined })}</p>
      <p className="mac-pop-note">{now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} · {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
      <table className="mac-cal">
        <thead><tr>{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <th key={i}>{d}</th>)}</tr></thead>
        <tbody>
          {monthGrid(y, m).map((w, i) => (
            <tr key={i}>{w.map((d, j) => <td key={j} className={d === now.getDate() ? 'is-today' : undefined}>{d || ''}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </Popover>
  );
}
