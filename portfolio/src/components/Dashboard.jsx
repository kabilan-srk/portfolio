import React from 'react';
import Home from './Home';
import StatusStrip from './StatusStrip';
import Experience from './Experience';
import Projects from './Projects';
import Skills from './Skills';
import Contact from './Contact';

export default function Dashboard({ data, contactProps, onOpenTerminal, onOpenResume }) {
  return (
    <main>
      <Home personal={data.personal} onOpenTerminal={onOpenTerminal} onOpenResume={onOpenResume} />
      <div className="page">
        <StatusStrip />
        <Experience experience={data.experience} />
        <Projects projects={data.projects} />
        <Skills skills={data.skills} />
        <Contact {...contactProps} />
      </div>
    </main>
  );
}
