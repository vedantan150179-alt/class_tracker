import React from 'react';

// Brand Logo with graduation cap & attendance checkmark
export function AppLogo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id="checkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      {/* Background Rounded Shield / Tile */}
      <rect width="48" height="48" rx="14" fill="url(#logoGrad)" />
      {/* Graduation Cap */}
      <path d="M24 12L38 19L24 26L10 19L24 12Z" fill="#ffffff" />
      <path d="M14 21.5V28C14 31 18.5 33.5 24 33.5C29.5 33.5 34 31 34 28V21.5" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 19V27" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      {/* Small Checkmark Badge */}
      <circle cx="36" cy="35" r="9" fill="url(#checkGrad)" stroke="#ffffff" strokeWidth="2" />
      <path d="M32.5 35L35 37.5L39.5 33" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Hero Classroom Illustration for Home Header
export function HeroClassroomIllustration() {
  return (
    <svg viewBox="0 0 400 160" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto', maxHeight: 150 }}>
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="400" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4f46e5" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
        <linearGradient id="glowGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <rect width="400" height="160" rx="16" fill="url(#bgGrad)" />
      {/* Ambient background rings */}
      <circle cx="340" cy="30" r="70" fill="url(#glowGrad)" />
      <circle cx="380" cy="110" r="50" fill="url(#glowGrad)" />

      {/* Decorative Classroom Elements */}
      {/* Teacher / Podium */}
      <rect x="30" y="85" width="46" height="55" rx="6" fill="#ffffff" fillOpacity="0.2" />
      <rect x="26" y="80" width="54" height="8" rx="4" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="53" cy="62" r="12" fill="#ffffff" fillOpacity="0.9" />
      <path d="M41 78C41 72 45 70 53 70C61 70 65 72 65 78" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

      {/* Blackboard / Smartboard */}
      <rect x="95" y="24" width="130" height="74" rx="8" fill="#ffffff" fillOpacity="0.12" stroke="#ffffff" strokeWidth="2" strokeDasharray="3 3" />
      <rect x="106" y="38" width="40" height="6" rx="3" fill="#34d399" />
      <rect x="106" y="52" width="80" height="4" rx="2" fill="#ffffff" fillOpacity="0.7" />
      <rect x="106" y="62" width="60" height="4" rx="2" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="204" cy="46" r="10" fill="#38bdf8" fillOpacity="0.4" />

      {/* Student Desks */}
      <g opacity="0.95">
        {/* Student 1 */}
        <circle cx="260" cy="92" r="10" fill="#ffffff" />
        <rect x="246" y="106" width="28" height="34" rx="4" fill="#60a5fa" />
        {/* Student 2 */}
        <circle cx="308" cy="85" r="10" fill="#ffffff" />
        <rect x="294" y="99" width="28" height="41" rx="4" fill="#34d399" />
        {/* Student 3 */}
        <circle cx="356" cy="94" r="10" fill="#ffffff" />
        <rect x="342" y="108" width="28" height="32" rx="4" fill="#fbbf24" />
      </g>
    </svg>
  );
}

// Attendance Illustration
export function AttendanceIllustration({ size = 70 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="20" fill="#e0e7ff" />
      <rect x="20" y="16" width="40" height="48" rx="6" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
      <rect x="28" y="12" width="24" height="8" rx="4" fill="#4f46e5" />
      <line x1="28" y1="30" x2="52" y2="30" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="28" y1="40" x2="44" y2="40" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="11" fill="#10b981" />
      <path d="M45.5 50L48.5 53L54.5 47" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Contacts Illustration
export function ContactsIllustration({ size = 70 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="20" fill="#fef3c7" />
      <rect x="20" y="18" width="40" height="46" rx="6" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
      <circle cx="40" cy="34" r="7" fill="#f59e0b" />
      <path d="M30 49C30 45 34 43 40 43C46 43 50 45 50 49" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="52" cy="50" r="8" fill="#3b82f6" />
      <path d="M49 50L51 52L55 48" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Schedule Illustration
export function ScheduleIllustration({ size = 70 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="20" fill="#fee2e2" />
      <rect x="18" y="20" width="44" height="42" rx="8" fill="#ffffff" stroke="#ef4444" strokeWidth="2.5" />
      <path d="M18 32H62" stroke="#ef4444" strokeWidth="2" />
      <rect x="26" y="14" width="4" height="8" rx="2" fill="#ef4444" />
      <rect x="50" y="14" width="4" height="8" rx="2" fill="#ef4444" />
      <circle cx="30" cy="42" r="3" fill="#ef4444" fillOpacity="0.4" />
      <circle cx="40" cy="42" r="3" fill="#ef4444" fillOpacity="0.4" />
      <circle cx="50" cy="42" r="3" fill="#ef4444" />
      <circle cx="30" cy="52" r="3" fill="#ef4444" fillOpacity="0.4" />
      <circle cx="40" cy="52" r="3" fill="#ef4444" fillOpacity="0.4" />
    </svg>
  );
}

// Groups Illustration
export function GroupsIllustration({ size = 70 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="20" fill="#f3e8ff" />
      <circle cx="40" cy="30" r="8" fill="#8b5cf6" />
      <path d="M28 48C28 43 33 41 40 41C47 41 52 43 52 48" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="25" cy="34" r="6" fill="#a855f7" fillOpacity="0.6" />
      <circle cx="55" cy="34" r="6" fill="#a855f7" fillOpacity="0.6" />
      <path d="M16 52C16 48 20 46 25 46" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
      <path d="M64 52C64 48 60 46 55 46" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
    </svg>
  );
}

// Files & Database Illustration
export function FilesIllustration({ size = 70 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="20" fill="#d1fae5" />
      <rect x="22" y="20" width="36" height="42" rx="6" fill="#ffffff" stroke="#10b981" strokeWidth="2.5" />
      <path d="M30 32H50" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 40H44" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="48" cy="48" r="9" fill="#10b981" />
      <path d="M48 44V52M44 48H52" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
