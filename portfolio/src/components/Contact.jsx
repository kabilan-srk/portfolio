import React from 'react';
import { Send, Github, Mail } from 'lucide-react';

function Field({ id, label, hint, error, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}{hint && <span className="field-hint"> {hint}</span>}</label>
      {children}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

export default function Contact({ formData, formErrors, isSubmitting, submitStatus, handleInputChange, handleSubmit }) {
  return (
    <section id="contact" className="section contact-section">
      <div className="contact-grid">
        <div>
          <div className="section-head">
            <h2>Contact</h2>
            <p>Send a message and it lands in my inbox.</p>
          </div>
          <div className="contact-links">
            <a className="btn btn-outline" href="https://github.com/kabilan-srk" target="_blank" rel="noopener noreferrer">
              <Github size={16} /> GitHub
            </a>
            <a className="btn btn-outline" href="mailto:kabilansrkk@gmail.com">
              <Mail size={16} /> Email
            </a>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <Field id="contact-name" label="Name" error={formErrors.name}>
            <input id="contact-name" type="text" name="name" value={formData.name} onChange={handleInputChange}
              placeholder="Your name" autoComplete="name"
              aria-invalid={!!formErrors.name} aria-describedby={formErrors.name ? 'contact-name-error' : undefined} />
          </Field>
          <Field id="contact-email" label="Email" error={formErrors.email}>
            <input id="contact-email" type="email" name="email" value={formData.email} onChange={handleInputChange}
              placeholder="you@example.com" autoComplete="email"
              aria-invalid={!!formErrors.email} aria-describedby={formErrors.email ? 'contact-email-error' : undefined} />
          </Field>
          <Field id="contact-phone" label="Phone" hint="(optional)">
            <input id="contact-phone" type="tel" name="phone" value={formData.phone} onChange={handleInputChange}
              placeholder="+91 ..." autoComplete="tel" />
          </Field>
          <Field id="contact-message" label="Message" error={formErrors.message}>
            <textarea id="contact-message" name="message" rows={5} value={formData.message} onChange={handleInputChange}
              placeholder="What would you like to talk about?"
              aria-invalid={!!formErrors.message} aria-describedby={formErrors.message ? 'contact-message-error' : undefined} />
          </Field>

          <div role="status" aria-live="polite">
            {submitStatus && (
              <p className={`form-status ${submitStatus === 'SUCCESS' ? 'ok' : 'bad'}`}>
                {submitStatus === 'SUCCESS' ? 'Message sent. Thank you.' : 'Sending failed. Please try again.'}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-solid" disabled={isSubmitting}>
            <Send size={15} /> {isSubmitting ? 'Sending...' : 'Send message'}
          </button>
        </form>
      </div>
    </section>
  );
}
