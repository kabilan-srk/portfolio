import React, { useState, useEffect, useRef } from 'react';
import { portfolioData } from './data/portfolioData';
import { useScrollSpy } from './hooks/useScrollSpy';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import Terminal from './components/Terminal';
import CommandPalette from './components/CommandPalette';
import Boot from './components/Boot';
import MacShell from './components/MacShell';
import ResumeViewer from './components/ResumeViewer';
import { createHistory, visit, back, forward, canBack, canForward, current } from './lib/sectionHistory';
import { shouldShowBoot, markBootShown } from './lib/bootGate';
import { buildPaletteItems } from './lib/paletteItems';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [booting, setBooting] = useState(() => {
    let storage;
    try { storage = window.sessionStorage; } catch { storage = { getItem() { throw new Error('blocked'); } }; }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    return shouldShowBoot({ storage, reducedMotion });
  });
  const finishBoot = () => {
    try { markBootShown(window.sessionStorage); } catch { /* storage unavailable */ }
    setBooting(false);
  };
  const [navHistory, setNavHistory] = useState(() => createHistory('home'));
  const [resumeOpen, setResumeOpen] = useState(false);
  const [termMin, setTermMin] = useState(false);
  const [termMax, setTermMax] = useState(false);
  const [safariHidden, setSafariHidden] = useState(false);
  const [safariMax, setSafariMax] = useState(false);
  const termMinRef = useRef(false);
  termMinRef.current = termMin;
  // The global key handler captures toggleView once, so it reads the live minimised flag from a ref.
  const toggleView = () => {
    if (termMinRef.current) { setTermMin(false); setView('terminal'); return; }
    setView(v => (v === 'terminal' ? 'dashboard' : 'terminal'));
  };
  const closeTerminal = () => { setView('dashboard'); setTermMin(false); setTermMax(false); };
  const openTerminal = () => { setTermMin(false); setView('terminal'); };
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');

  const activeSection = useScrollSpy();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  const revealSection = (sectionId) => {
    setView('dashboard');
    setTermMin(false);
    setSafariHidden(false);
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(sectionId)));
  };

  const goToSection = (sectionId) => {
    setNavHistory(h => visit(h, sectionId));
    revealSection(sectionId);
  };
  const goBack = () => { const h = back(navHistory); setNavHistory(h); revealSection(current(h)); };
  const goForward = () => { const h = forward(navHistory); setNavHistory(h); revealSection(current(h)); };

  // Ctrl+` keyboard shortcut for terminal
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        toggleView();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(o => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const EMAIL = 'kabilansrkk@gmail.com';
  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2000); };

  const copyEmail = () => {
    navigator.clipboard?.writeText(EMAIL).then(() => flash('EMAIL COPIED'), () => flash('COPY FAILED'));
  };

  const paletteItems = buildPaletteItems({
    view,
    goToSection,
    toggleView,
    resumeUrl: portfolioData.personal.resumeUrl,
    openResume: () => setResumeOpen(true),
    projects: portfolioData.projects,
    copyEmail,
  });

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Enter your name';
    if (!formData.email.trim()) {
      errors.email = 'Enter your email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Enter a valid email address';
    }
    if (!formData.message.trim()) errors.message = 'Enter a message';
    return errors;
  };

  const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    setIsSubmitting(true);
    setFormErrors({});

    if (FORM_ENDPOINT) {
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        setSubmitStatus('SUCCESS');
        setFormData({ name: '', email: '', phone: '', message: '' });
        setTimeout(() => setSubmitStatus(''), 5000);
      } catch (err) {
        console.error('Form submit error', err);
        setSubmitStatus('ERROR');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitStatus('SUCCESS');
      setFormData({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setSubmitStatus(''), 5000);
    }, 1500);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <>
    {booting && <Boot onDone={finishBoot} />}
    <MacShell
      url="kabilansrk.me"
      onOpenResume={() => setResumeOpen(true)}
      githubUrl="https://github.com/kabilan-srk"
      email={EMAIL}
      onGoTo={goToSection}
      onOpenPalette={() => setPaletteOpen(true)}
      onCopyEmail={copyEmail}
      onShare={() => navigator.clipboard?.writeText('https://kabilansrk.me').then(() => flash('LINK COPIED'), () => flash('COPY FAILED'))}
      activeSection={activeSection}
      canBack={canBack(navHistory)}
      canForward={canForward(navHistory)}
      onBack={goBack}
      onForward={goForward}
      onToggleTerminal={toggleView}
      safariHidden={safariHidden}
      safariMax={safariMax}
      onSafariClose={() => setSafariHidden(true)}
      onSafariMax={() => setSafariMax(m => !m)}
      onHome={() => (safariHidden ? setSafariHidden(false) : goToSection('home'))}
      termOpen={view === 'terminal'}
      overlay={<>{resumeOpen && <ResumeViewer url={portfolioData.personal.resumeUrl} onClose={() => setResumeOpen(false)} />}{view === 'terminal' && (
        <Terminal
          onExit={closeTerminal}
          onMinimize={() => setTermMin(true)}
          onMaximize={() => setTermMax(m => !m)}
          minimized={termMin}
          maximized={termMax}
          goToSection={goToSection}
          portfolioData={portfolioData}
        />
      )}</>}
    >
    <div style={{ minHeight: '100%', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <Navigation
        activeSection={activeSection}
        scrollToSection={goToSection}
        name={portfolioData.personal.name}
        onToggleTerminal={toggleView}
      />

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={paletteItems} />

      {toast && (
        <div className="dark-surface" style={{
          position: 'fixed', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', zIndex: 10000,
          padding: '0.5rem 1rem', backgroundColor: '#0a0c10', border: '1px solid var(--border-accent)',
          color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.1em',
        }}>{toast}</div>
      )}

      <Dashboard
        data={portfolioData}
        onOpenTerminal={openTerminal}
        onOpenResume={() => setResumeOpen(true)}
        contactProps={{ formData, formErrors, isSubmitting, submitStatus, handleInputChange, handleSubmit }}
      />

      <Footer name={portfolioData.personal.name} />
    </div>
    </MacShell>
    </>
  );
}
