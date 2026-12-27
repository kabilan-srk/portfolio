import React from 'react';
import { FileText, Mail, Github, Terminal as TerminalGlyph } from 'lucide-react';

// Original macOS-style app icons (rounded squircle, gradient, soft top gloss), drawn here as SVG.
function Tile({ id, from, to, children, stroke }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="98" rx="22.4" fill={`url(#${id}-bg)`} stroke={stroke || 'rgba(0,0,0,0.25)'} strokeWidth="1" />
      <path d="M23.4 1h53.2C89 1 99 11 99 23.4V48C70 56 30 56 1 48V23.4C1 11 11 1 23.4 1z" fill={`url(#${id}-gloss)`} />
      {children}
    </svg>
  );
}

export function HomeIcon() {
  return (
    <Tile id="dk-home" from="#59c8ff" to="#0a62d8">
      <circle cx="50" cy="50" r="33" fill="#fff" fillOpacity="0.95" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#cfe3fb" strokeWidth="2" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1="50" y1="19" x2="50" y2={i % 3 === 0 ? 25 : 22} stroke="#8aa4c4" strokeWidth="1.4" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <path d="M50 50 L61 39 L65 35 L56 56 Z" fill="#ff3b30" transform="rotate(0 50 50)" />
      <path d="M50 50 L39 61 L35 65 L44 44 Z" fill="#e8ecf2" />
      <path d="M65 35 L56 56 L44 44 Z" fill="#ff3b30" />
      <path d="M35 65 L44 44 L56 56 Z" fill="#dfe5ee" />
      <circle cx="50" cy="50" r="2.6" fill="#fff" stroke="#9aa9bd" strokeWidth="0.8" />
    </Tile>
  );
}

export function ProjectsIcon() {
  return (
    <Tile id="dk-proj" from="#eaf6ff" to="#b7d9f7">
      <path d="M17 33c0-3 2-5 5-5h16l7 7h31c3 0 5 2 5 5v31c0 3-2 5-5 5H22c-3 0-5-2-5-5z" fill="#2c8de0" />
      <path d="M17 42c0-3 2-5 5-5h56c3 0 5 2 5 5v26c0 3-2 5-5 5H22c-3 0-5-2-5-5z" fill="#5ec1ff" />
    </Tile>
  );
}

export function TerminalTileIcon() {
  return (
    <Tile id="dk-term" from="#4a4a4e" to="#0b0b0d" stroke="rgba(255,255,255,0.35)">
      <TerminalGlyph x="24" y="24" width="52" height="52" color="#fff" strokeWidth={2.2} />
    </Tile>
  );
}

// An electric engine seen from the front, on its track.
export function TrainTileIcon() {
  return (
    <Tile id="dk-train" from="#ffd84a" to="#e0a400">
      <path d="M36 78 L26 92 M64 78 L74 92" stroke="#4a4f57" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 85h40" stroke="#7a5a3a" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 20l10-8 10 8" fill="none" stroke="#33373c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M31 21h38c4 0 6 2 7 6l4 27v18c0 4-2 6-6 6H26c-4 0-6-2-6-6V54l4-27c1-4 3-6 7-6z" fill="#f3f0e8" />
      <path d="M20 55h60v10H20z" fill="#c4361f" />
      <path d="M31 28h17v18H28zM52 28h17l3 18H52z" fill="#16202a" />
      <circle cx="30" cy="71" r="3.6" fill="#fff3c4" stroke="#8a877f" />
      <circle cx="70" cy="71" r="3.6" fill="#fff3c4" stroke="#8a877f" />
    </Tile>
  );
}

export function MailIcon() {
  return (
    <Tile id="dk-mail" from="#6cc7ff" to="#1769e0">
      <Mail x="22" y="22" width="56" height="56" color="#fff" strokeWidth={2} />
    </Tile>
  );
}

export function GithubTileIcon() {
  return (
    <Tile id="dk-gh" from="#5b6472" to="#161b22">
      <Github x="22" y="22" width="56" height="56" color="#fff" strokeWidth={1.8} />
    </Tile>
  );
}

export function ResumeIcon() {
  return (
    <Tile id="dk-doc" from="#ffc468" to="#ee5d0f">
      <FileText x="22" y="22" width="56" height="56" color="#fff" strokeWidth={2} />
    </Tile>
  );
}

