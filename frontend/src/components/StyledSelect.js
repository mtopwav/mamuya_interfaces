import React, { Children, isValidElement, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './StyledSelect.css';

function collectOptions(children) {
  const options = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const rawValue = child.props.value;
    const label = child.props.children;
    const value = rawValue != null
      ? String(rawValue)
      : (typeof label === 'string' || typeof label === 'number' ? String(label) : '');
    options.push({
      value,
      label,
      disabled: Boolean(child.props.disabled)
    });
  });
  return options;
}

function splitStyle(style) {
  if (!style) return { box: undefined, trigger: undefined };
  const { width, maxWidth, minWidth, ...rest } = style;
  const box = {};
  if (width != null) box.width = width;
  if (maxWidth != null) box.maxWidth = maxWidth;
  if (minWidth != null) box.minWidth = minWidth;
  return {
    box: Object.keys(box).length ? box : undefined,
    trigger: Object.keys(rest).length ? rest : undefined
  };
}

function StyledSelect({
  value,
  onChange,
  className = '',
  children,
  id,
  disabled,
  required,
  name,
  style
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const options = collectOptions(children);
  const currentValue = String(value ?? '');
  const selected = options.find((option) => option.value === currentValue);
  const { box, trigger } = splitStyle(style);

  useEffect(() => {
    if (!open) return undefined;

    const place = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 220 && rect.top > spaceBelow;
      setMenuStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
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

  const choose = (option) => {
    if (option.disabled) return;
    setOpen(false);
    if (onChange) onChange({ target: { value: option.value, name } });
  };

  const menu = open ? (
    <ul ref={menuRef} className="styled-select__menu" role="listbox" style={menuStyle}>
      {options.map((option, index) => (
        <li key={`${option.value}-${index}`}>
          <button
            type="button"
            role="option"
            aria-selected={option.value === currentValue}
            disabled={option.disabled}
            className={`styled-select__option${option.value === currentValue ? ' is-selected' : ''}`}
            onClick={() => choose(option)}
          >
            {option.label}
          </button>
        </li>
      ))}
    </ul>
  ) : null;

  return (
    <div
      ref={rootRef}
      className={`styled-select${open ? ' is-open' : ''}${disabled ? ' is-disabled' : ''}`}
      style={box}
    >
      <button
        type="button"
        id={id}
        name={name}
        className={`styled-select__trigger${className ? ` ${className}` : ''}`}
        style={trigger}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!disabled) setOpen((isOpen) => !isOpen);
        }}
      >
        <span className="styled-select__value">{selected ? selected.label : currentValue}</span>
        <span className="styled-select__chevron" aria-hidden="true" />
      </button>
      {menu && typeof document !== 'undefined' ? createPortal(menu, document.body) : null}
      {required ? (
        <input
          tabIndex={-1}
          aria-hidden="true"
          className="styled-select__required"
          value={currentValue}
          required
          onChange={() => {}}
        />
      ) : null}
    </div>
  );
}

export default StyledSelect;
