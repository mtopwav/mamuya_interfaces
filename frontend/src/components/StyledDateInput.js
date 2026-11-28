import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './StyledDateInput.css';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function parseYmd(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return null;
  const [year, month, day] = String(value).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function toYmd(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDisplay(value) {
  const date = parseYmd(value);
  if (!date) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function isBefore(a, b) {
  return toYmd(a) < toYmd(b);
}

function isAfter(a, b) {
  return toYmd(a) > toYmd(b);
}

function buildDays(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function StyledDateInput({
  value = '',
  onChange,
  className = '',
  id,
  title,
  min,
  max,
  disabled,
  style,
  name
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const selected = parseYmd(value);
  const [view, setView] = useState(() => selected || startOfToday());
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const minDate = parseYmd(min);
  const maxDate = parseYmd(max);

  const days = useMemo(
    () => buildDays(view.getFullYear(), view.getMonth()),
    [view]
  );

  useEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = 292;
      let left = rect.left;
      if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - width - 8);
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 340 && rect.top > spaceBelow;
      setMenuStyle({
        position: 'fixed',
        left,
        width,
        zIndex: 5000,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 })
      });
    };
    place();
    const onPointer = (event) => {
      const target = event.target;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  const emit = (next) => {
    if (onChange) onChange({ target: { value: next, name } });
  };

  const isDisabledDay = (date) => {
    if (minDate && isBefore(date, minDate)) return true;
    if (maxDate && isAfter(date, maxDate)) return true;
    return false;
  };

  const choose = (date) => {
    if (isDisabledDay(date)) return;
    emit(toYmd(date));
    setOpen(false);
  };

  const today = startOfToday();
  const todayDisabled = isDisabledDay(today);

  const menu = open ? (
    <div ref={menuRef} className="styled-date__panel" style={menuStyle} role="dialog" aria-label="Calendar">
      <div className="styled-date__header">
        <button
          type="button"
          className="styled-date__nav"
          aria-label="Previous month"
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
        >
          ‹
        </button>
        <strong>{MONTHS[view.getMonth()]} {view.getFullYear()}</strong>
        <button
          type="button"
          className="styled-date__nav"
          aria-label="Next month"
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
        >
          ›
        </button>
      </div>
      <div className="styled-date__weekdays">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="styled-date__grid">
        {days.map((date) => {
          const ymd = toYmd(date);
          const outside = date.getMonth() !== view.getMonth();
          const isSelected = value && ymd === value;
          const isToday = ymd === toYmd(today);
          const dayDisabled = isDisabledDay(date);
          return (
            <button
              key={ymd}
              type="button"
              disabled={dayDisabled}
              className={[
                'styled-date__day',
                outside ? 'is-outside' : '',
                isSelected ? 'is-selected' : '',
                isToday ? 'is-today' : ''
              ].filter(Boolean).join(' ')}
              onClick={() => choose(date)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
      <div className="styled-date__footer">
        <button type="button" className="styled-date__link" onClick={() => { emit(''); setOpen(false); }}>
          Clear
        </button>
        <button
          type="button"
          className="styled-date__link"
          disabled={todayDisabled}
          onClick={() => choose(today)}
        >
          Today
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div ref={rootRef} className={`styled-date${open ? ' is-open' : ''}`} style={style}>
      <button
        type="button"
        id={id}
        title={title}
        disabled={disabled}
        className={`styled-date__trigger${className ? ` ${className}` : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (disabled) return;
          setView(selected || startOfToday());
          setOpen((isOpen) => !isOpen);
        }}
      >
        <span className={value ? 'styled-date__text' : 'styled-date__placeholder'}>
          {value ? formatDisplay(value) : 'dd/mm/yyyy'}
        </span>
        <svg className="styled-date__icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      {menu && typeof document !== 'undefined' ? createPortal(menu, document.body) : null}
    </div>
  );
}

export default StyledDateInput;
