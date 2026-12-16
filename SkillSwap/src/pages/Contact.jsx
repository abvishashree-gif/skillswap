import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    setErrors({});
  };

  return (
    <div className="info-page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact Us</h1>
          <p className="page-subtitle">
            Have a question about campus onboarding, skill verification, or feedback? Reach
            out to the SkillSwap team.
          </p>
        </div>
      </div>

      <div className="profile-details-grid">
        <section className="card">
          <h2 className="section-card-title" style={{ marginBottom: '18px' }}>
            Campus Support Desk
          </h2>
          <div className="info-list">
            <div className="info-row">
              <div className="info-row-icon">
                <Mail size={18} />
              </div>
              <div>
                <div className="info-row-label">Support Email</div>
                <div className="info-row-value">support@skillswap.edu</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <Phone size={18} />
              </div>
              <div>
                <div className="info-row-label">Student Helpdesk</div>
                <div className="info-row-value">+1 (555) 234-8910 (Mon–Fri, 9AM–5PM)</div>
              </div>
            </div>
            <div className="info-row">
              <div className="info-row-icon">
                <MapPin size={18} />
              </div>
              <div>
                <div className="info-row-label">Campus Innovation Center</div>
                <div className="info-row-value">
                  Block C, Student Collaboration Hub, University Campus
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="section-card-title" style={{ marginBottom: '18px' }}>
            Send a Message
          </h2>

          {submitted && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              <span>
                Your message has been received! Our student support coordinator will
                reply soon.
              </span>
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-name">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                className={`form-control ${errors.name ? 'has-error' : ''}`}
                placeholder="Your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-email">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                className={`form-control ${errors.email ? 'has-error' : ''}`}
                placeholder="you@skillswap.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group full-width">
              <label className="form-label" htmlFor="contact-subject">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                className={`form-control ${errors.subject ? 'has-error' : ''}`}
                placeholder="How can we help?"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
              {errors.subject && <span className="form-error">{errors.subject}</span>}
            </div>

            <div className="form-group full-width">
              <label className="form-label" htmlFor="contact-msg">
                Message
              </label>
              <textarea
                id="contact-msg"
                className={`form-control ${errors.message ? 'has-error' : ''}`}
                placeholder="Write your question or suggestion..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              {errors.message && <span className="form-error">{errors.message}</span>}
            </div>

            <div className="form-group full-width">
              <button type="submit" className="btn btn-primary">
                <Send size={16} />
                Submit
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
