import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { FAQ_ITEMS } from '../data/sampleData';

export default function Help() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="info-page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Help &amp; Frequently Asked Questions</h1>
          <p className="page-subtitle">
            Quick answers on creating your profile, exchanging skills, and scheduling
            sessions.
          </p>
        </div>
        <Link to="/contact" className="btn btn-primary">
          Still Need Help? Contact Us
        </Link>
      </div>

      <section className="faq-list">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <article className="faq-item" key={item.question}>
              <button
                type="button"
                className="faq-trigger"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <HelpCircle size={18} color="#2563EB" />
                  {item.question}
                </span>
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {isOpen && <div className="faq-answer">{item.answer}</div>}
            </article>
          );
        })}
      </section>
    </div>
  );
}
