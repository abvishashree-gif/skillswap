import React from 'react';

export function AuthEducationIllustration() {
  return (
    <svg
      viewBox="0 0 380 240"
      style={{ width: '100%', height: 'auto', maxWidth: '340px', display: 'block' }}
      role="img"
      aria-label="Students exchanging skills illustration"
    >
      <defs>
        <linearGradient id="cardGradA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="cardGradB" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>

      {/* Soft backdrop circles */}
      <circle cx="190" cy="120" r="102" fill="rgba(255,255,255,0.08)" />
      <circle cx="190" cy="120" r="72" fill="rgba(255,255,255,0.07)" />

      {/* Left Student Card */}
      <rect x="26" y="42" width="136" height="106" rx="16" fill="#FFFFFF" opacity="0.96" />
      <circle cx="62" cy="76" r="18" fill="url(#cardGradA)" />
      <text x="62" y="81" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
        AM
      </text>
      <rect x="90" y="65" width="54" height="8" rx="4" fill="#172554" />
      <rect x="90" y="79" width="40" height="6" rx="3" fill="#94A3B8" />
      <rect x="40" y="108" width="108" height="24" rx="8" fill="#EFF6FF" />
      <text x="94" y="124" textAnchor="middle" fill="#2563EB" fontSize="11" fontWeight="700">
        Teaches React.js
      </text>

      {/* Right Student Card */}
      <rect x="218" y="92" width="136" height="106" rx="16" fill="#FFFFFF" opacity="0.96" />
      <circle cx="254" cy="126" r="18" fill="url(#cardGradB)" />
      <text x="254" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
        AN
      </text>
      <rect x="282" y="115" width="54" height="8" rx="4" fill="#172554" />
      <rect x="282" y="129" width="40" height="6" rx="3" fill="#94A3B8" />
      <rect x="232" y="158" width="108" height="24" rx="8" fill="#F3E8FF" />
      <text x="286" y="174" textAnchor="middle" fill="#7C3AED" fontSize="11" fontWeight="700">
        Teaches UI/UX
      </text>

      {/* Exchange Arrows Bridge */}
      <circle cx="190" cy="118" r="22" fill="#F59E0B" />
      <path
        d="M180 113 H198 M194 109 L199 113 L194 117 M200 123 H182 M186 119 L181 123 L186 127"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Verified Session Pill */}
      <rect x="112" y="204" width="156" height="26" rx="13" fill="rgba(22, 163, 74, 0.92)" />
      <text x="190" y="221" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
        Peer Session Confirmed
      </text>
    </svg>
  );
}
