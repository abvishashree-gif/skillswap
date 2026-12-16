import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer({ showLinks = true }) {
  return (
    <footer className="app-footer">
      <div>
        <strong>SkillSwap</strong> — Student Skill Exchange Platform &copy; {new Date().getFullYear()}
      </div>
      {showLinks && (
        <div className="footer-links">
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/help">Help / FAQ</Link>
        </div>
      )}
    </footer>
  );
}
