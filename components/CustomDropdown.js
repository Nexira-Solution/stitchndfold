'use client';

import { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomDropdown({
  label,
  options = [],
  value,
  onChange,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listboxId = useId();

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) || options[0];

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  // Handle keyboard navigation
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        const currentIndex = options.findIndex((opt) => String(opt.value) === String(value));
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
      } else if (highlightedIndex >= 0 && highlightedIndex < options.length) {
        onChange(options[highlightedIndex].value);
        setIsOpen(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(options.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
      }
    }
  }

  function handleSelect(optValue) {
    onChange(optValue);
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="block text-[10.5px] uppercase tracking-wider font-semibold text-[#76605F] mb-1.5">
          {label}
        </label>
      )}

      {/* Dropdown Trigger Button */}
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 text-xs font-medium transition-all select-none ${
          isOpen
            ? 'bg-white border-[#B86F66] ring-2 ring-[#B86F66]/15 text-[#3A2A24] shadow-sm'
            : 'bg-[#F5ECF5]/60 hover:bg-[#F5ECF5] border-[#E3D4D9] text-[#3A2A24]'
        }`}
      >
        <span className="truncate pr-1">
          {selectedOption?.label || selectedOption?.name || 'Select'}
        </span>
        <ChevronDown
          size={15}
          strokeWidth={2}
          className={`shrink-0 text-[#76605F] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#B86F66]' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Popup - Strictly matches parent container width, never overflows */}
      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl bg-white border border-[#E3D4D9] shadow-xl z-50 py-1.5 text-xs text-[#3A2A24] animate-fade-in focus:outline-none"
        >
          {options.map((opt, idx) => {
            const isSelected = String(opt.value) === String(value);
            const isHighlighted = idx === highlightedIndex;

            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                onMouseEnter={() => setHighlightedIndex(idx)}
                className={`min-h-[40px] px-3.5 py-2.5 cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-[#F5ECF5] text-[#B86F66] font-semibold'
                    : isHighlighted
                    ? 'bg-[#ECE0EC]/50 text-[#3A2A24]'
                    : 'text-[#3A2A24] hover:bg-[#F5ECF5]'
                }`}
              >
                <span className="truncate">{opt.label || opt.name}</span>
                {isSelected && (
                  <Check size={14} strokeWidth={2.5} className="shrink-0 text-[#B86F66]" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
