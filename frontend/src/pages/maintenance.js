import React from 'react';
import logo from '../images/logo.png';
import './maintenance.css';

function Mechanic({ variant }) {
  const className = variant === 'partner'
    ? 'maintenance-character maintenance-character-partner'
    : 'maintenance-character';

  return (
        <div className={className} aria-hidden="true">
          {variant === 'lead' && (
          <div className="maintenance-gear-float">
            <svg className="maintenance-gear" viewBox="0 0 64 64">
              <g>
                <rect x="28" y="2" width="8" height="12" rx="2" />
                <rect x="28" y="50" width="8" height="12" rx="2" />
                <rect x="2" y="28" width="12" height="8" rx="2" />
                <rect x="50" y="28" width="12" height="8" rx="2" />
                <rect x="10" y="10" width="8" height="12" rx="2" transform="rotate(-45 14 16)" />
                <rect x="46" y="10" width="8" height="12" rx="2" transform="rotate(45 50 16)" />
                <rect x="10" y="42" width="8" height="12" rx="2" transform="rotate(45 14 48)" />
                <rect x="46" y="42" width="8" height="12" rx="2" transform="rotate(-45 50 48)" />
                <circle cx="32" cy="32" r="16" />
                <circle className="maintenance-gear-hole" cx="32" cy="32" r="6" />
              </g>
            </svg>
          </div>
          )}
          <svg className="maintenance-shadow-svg" viewBox="0 0 140 180">
            <ellipse className="maintenance-shadow" cx="70" cy="168" rx="34" ry="7" />
          </svg>
          <svg className="maintenance-figure" viewBox="0 0 140 180">
            <g className="maintenance-arm maintenance-arm-back">
              <rect x="30" y="82" width="14" height="36" rx="7" />
            </g>
            <g className="maintenance-leg maintenance-leg-left">
              <rect x="52" y="132" width="14" height="28" rx="6" />
            </g>
            <g className="maintenance-leg maintenance-leg-right">
              <rect x="74" y="132" width="14" height="28" rx="6" />
            </g>
            <g className="maintenance-body">
              <rect className="maintenance-torso" x="46" y="78" width="48" height="58" rx="16" />
              <rect className="maintenance-pocket" x="58" y="96" width="24" height="8" rx="3" />
            </g>
            <g className="maintenance-arm maintenance-arm-front">
              <rect x="90" y="86" width="14" height="30" rx="7" />
              <g className="maintenance-computer">
                <rect className="maintenance-computer-base" x="76" y="122" width="44" height="8" rx="2" />
                <rect className="maintenance-computer-screen" x="80" y="96" width="36" height="24" rx="3" />
                <rect className="maintenance-computer-line maintenance-computer-line-a" x="84" y="102" width="18" height="2" rx="1" />
                <rect className="maintenance-computer-line maintenance-computer-line-b" x="84" y="107" width="12" height="2" rx="1" />
                <rect className="maintenance-computer-line maintenance-computer-line-c" x="84" y="112" width="20" height="2" rx="1" />
              </g>
            </g>
            <g className="maintenance-head-group">
              <circle className="maintenance-head" cx="70" cy="50" r="26" />
              <path className="maintenance-cap" d="M42 48c2-24 54-24 56 0v6H42z" />
              <rect className="maintenance-cap-brim" x="36" y="48" width="68" height="8" rx="4" />
              <g className="maintenance-gaze">
                <circle className="maintenance-eye" cx="60" cy="54" r="3.2" />
                <circle className="maintenance-eye" cx="80" cy="54" r="3.2" />
              </g>
              <path className="maintenance-smile" d="M60 64c4 6 16 6 20 0" />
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
        <div className="maintenance-crew">
          <Mechanic variant="lead" />
          <Mechanic variant="partner" />
        </div>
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
