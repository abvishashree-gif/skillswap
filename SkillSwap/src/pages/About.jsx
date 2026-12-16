import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, CalendarClock, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

export default function About() {
  const { isAuthenticated } = useSkillSwap();

  return (
    <div className="info-page-shell">
      <section className="about-hero">
        <h1>About SkillSwap</h1>
        <p>
          SkillSwap is a student-first peer skill exchange platform built to turn campus
          expertise into collaborative learning. Every student has something valuable to
          teach and something exciting to learn.
        </p>
        <div style={{ marginTop: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link
            to={isAuthenticated ? '/search-skills' : '/register'}
            className="btn btn-welcome-light"
          >
            {isAuthenticated ? 'Explore Peer Skills' : 'Create Student Account'}
          </Link>
          <Link to="/contact" className="btn btn-welcome-ghost">
            Contact Team
          </Link>
        </div>
      </section>

      <section className="features-grid-3">
        <article className="card card-hover">
          <div className="stat-icon-box stat-icon-blue" style={{ marginBottom: '14px' }}>
            <Users size={24} />
          </div>
          <h3 style={{ marginBottom: '8px', color: '#172554' }}>Cross-Department Peers</h3>
          <p className="skill-card-desc">
            Connect Computer Science builders with Visual Communication designers and Data
            Science analysts across all academic years.
          </p>
        </article>

        <article className="card card-hover">
          <div className="stat-icon-box stat-icon-purple" style={{ marginBottom: '14px' }}>
            <ArrowLeftRight size={24} />
          </div>
          <h3 style={{ marginBottom: '8px', color: '#172554' }}>Fair Skill Exchange</h3>
          <p className="skill-card-desc">
            Trade knowledge directly instead of paying tuition fees — teach React.js or
            Java while learning Python, Photoshop, or UI/UX Design.
          </p>
        </article>

        <article className="card card-hover">
          <div className="stat-icon-box stat-icon-green" style={{ marginBottom: '14px' }}>
            <CalendarClock size={24} />
          </div>
          <h3 style={{ marginBottom: '8px', color: '#172554' }}>Structured Sessions</h3>
          <p className="skill-card-desc">
            Schedule focused 1-on-1 study sessions, mark them completed, and share
            constructive star-rated peer feedback.
          </p>
        </article>
      </section>

      <section className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <div className="stat-icon-box stat-icon-blue">
            <GraduationCap size={24} />
          </div>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <h2 className="section-card-title" style={{ marginBottom: '8px' }}>
              Our Mission &amp; Architecture Readiness
            </h2>
            <p className="skill-card-desc" style={{ marginBottom: '10px' }}>
              SkillSwap empowers university communities to learn collaboratively in a safe,
              transparent environment. Students verify their campus Student ID, showcase
              verified skill levels, and build real portfolios through teaching.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16A34A', fontWeight: 600, fontSize: '0.9rem' }}>
              <ShieldCheck size={18} />
              Clean modular React frontend ready for Java Spring Boot &amp; MongoDB integration
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
