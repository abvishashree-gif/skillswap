import React from 'react';

function getInitials(name = 'Student') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StudentAvatar({ name, bg = '#2563EB', size = 42 }) {
  const fontSize = Math.max(12, Math.round(size * 0.36));

  return (
    <div
      className="student-avatar"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: `linear-gradient(135deg, ${bg}, #7C3AED)`,
        fontSize: `${fontSize}px`,
      }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
