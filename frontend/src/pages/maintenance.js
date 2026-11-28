import React from 'react';
import logo from '../images/logo.png';
import './maintenance.css';

function Computer() {
  return (
    <div className="maintenance-computer-wrap" aria-hidden="true">
      <svg className="maintenance-computer-art" viewBox="0 0 220 180">
        <ellipse className="maintenance-computer-shadow" cx="110" cy="170" rx="72" ry="8" />
        <g className="maintenance-computer-body">
          <rect className="maintenance-computer-neck" x="98" y="132" width="24" height="22" rx="4" />
          <rect className="maintenance-computer-base" x="62" y="150" width="96" height="12" rx="6" />
          <rect className="maintenance-computer-bezel" x="28" y="16" width="164" height="116" rx="14" />
          <rect className="maintenance-computer-screen" x="42" y="30" width="136" height="84" rx="8" />
          <rect className="maintenance-computer-line maintenance-computer-line-a" x="56" y="48" width="78" height="8" rx="4" />
          <rect className="maintenance-computer-line maintenance-computer-line-b" x="56" y="66" width="52" height="8" rx="4" />
          <rect className="maintenance-computer-line maintenance-computer-line-c" x="56" y="84" width="96" height="8" rx="4" />
          <rect className="maintenance-computer-cursor" x="158" y="82" width="4" height="12" rx="1" />
          <circle className="maintenance-computer-dot" cx="110" cy="120" r="3.5" />
        </g>
      </svg>
    </div>
  );
}

function Maintenance() {
  return (
    <div className="maintenance">
      <header className="maintenance-header">
        <div className="maintenance-header-content">
          <img src={logo} alt="Mamuya Auto Spare Parts Logo" className="maintenance-logo" />
          <h2 className="maintenance-brand">Mamuya Auto Spare Parts</h2>
        </div>
      </header>

      <main className="maintenance-main">
        <Computer />
        <p className="maintenance-label">Scheduled maintenance</p>
        <h1 className="maintenance-title">The system is under maintenance</h1>
        <p className="maintenance-text">
          Mamuya Auto Spare Parts is temporarily unavailable while we carry out maintenance.
          Please check back shortly. Your data is safe, and service will resume as soon as the work is complete.
        </p>
      </main>
    </div>
  );
}

export default Maintenance;
