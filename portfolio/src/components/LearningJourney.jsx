import React from 'react';

function TopicList({ items }) {
  return (
    <ul className="topic-list">
      {items.map(item => (
        <li key={item.topic}>
          <span className="topic-name">{item.topic}</span>
          {item.resource && item.resource !== 'TBD' && <span className="topic-ref">{item.resource}</span>}
        </li>
      ))}
    </ul>
  );
}

export default function LearningJourney({ learning }) {
  return (
    <section id="learning" className="section">
      <div className="section-head">
        <h2>Learning journey</h2>
        <p>What I am studying now and what comes next.</p>
      </div>

      <div className="learn-grid">
        <div className="learn-col">
          <h3><span className="status-dot status-dot--live" /> Learning now</h3>
          <TopicList items={learning.current} />
        </div>
        <div className="learn-col">
          <h3><span className="status-dot status-dot--plan" /> Next</h3>
          <TopicList items={learning.planned} />
        </div>
      </div>
    </section>
  );
}
