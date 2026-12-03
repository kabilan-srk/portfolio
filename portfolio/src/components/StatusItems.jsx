import React, { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff, Battery, BatteryLow, BatteryMedium, BatteryFull, BatteryCharging } from 'lucide-react';
import { formatMenuClock } from '../lib/macClock';
import { monthGrid } from '../lib/calendar';

function Popover({ label, trigger, children }) {
  const [open, setOpen] = useState(false);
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
  const read = () => {
    const c = navigator.connection;
    return { online: navigator.onLine !== false, type: c?.effectiveType, downlink: c?.downlink, rtt: c?.rtt };
  };
  const [net, setNet] = useState(read);
  useEffect(() => {
    const update = () => setNet(read());
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    navigator.connection?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      navigator.connection?.removeEventListener?.('change', update);
    };
  }, []);
  return (
    <Popover label="Wi-Fi" trigger={net.online ? <Wifi size={16} aria-hidden="true" /> : <WifiOff size={16} aria-hidden="true" />}>
      <p className="mac-pop-title">Wi-Fi</p>
      <p className="mac-pop-big">{net.online ? 'Connected' : 'Offline'}</p>
      {net.online && net.type && <p className="mac-pop-row"><span>Connection</span><span>{net.type.toUpperCase()}</span></p>}
      {net.online && net.downlink != null && <p className="mac-pop-row"><span>Downlink</span><span>{net.downlink} Mbps</span></p>}
      {net.online && net.rtt != null && <p className="mac-pop-row"><span>Latency</span><span>{net.rtt} ms</span></p>}
      {!net.online && <p className="mac-pop-note">No internet connection. This page keeps working; the contact form and live status need a connection.</p>}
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
