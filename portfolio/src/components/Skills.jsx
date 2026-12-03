import React from 'react';

export default function Skills({ skills }) {
  const tiers = skills.tiers.filter(t => t.items.length > 0);

  return (
    <section id="skills" className="section">
      <div className="section-head">
        <h2>What I use</h2>
        <p>Grouped by how often I reach for each tool.</p>
      </div>

      <div className="tiers">
        {tiers.map((tier) => (
          <div key={tier.id} className="tier-row">
            <h3 className="tier-label">{tier.label}</h3>
            <div className="chips">
              {tier.items.map(item => (
                <span key={item} className={`chip${tier.id === 'daily' ? ' chip-accent' : ''}`}>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
