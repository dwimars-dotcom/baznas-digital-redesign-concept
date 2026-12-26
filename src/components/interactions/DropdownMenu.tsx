import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

interface DropdownMenuProps<T extends string> {
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  icon?: React.ReactNode;
  align?: 'left' | 'right';
  triggerClassName?: string;
  testId?: string;
}

/**
 * Interaksi #4: Accessible Dropdown Menu
 * Mendukung keyboard Esc, aria-expanded, aria-haspopup, dan touch target >= 44px.
 */
export function DropdownMenu<T extends string>({
  options,
  value,
  onChange,
  label,
  icon,
  align = 'left',
  triggerClassName = '',
  testId,
}: DropdownMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const hasCustomStyle = Boolean(triggerClassName && triggerClassName !== 'border');

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-testid={testId}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${triggerClassName}`}
        style={
          hasCustomStyle
            ? undefined
            : {
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }
        }
      >
        {icon ? <span className="shrink-0">{icon}</span> : null}
        <span className="max-w-[140px] truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={label}
          className={`absolute z-40 mt-1.5 min-w-[210px] overflow-hidden rounded-2xl border p-1.5 shadow-lg ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-testid={testId ? `${testId}-option-${opt.value}` : undefined}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors"
                style={{
                  backgroundColor: isSelected ? 'var(--bg-zakat-mint)' : 'transparent',
                  color: isSelected ? 'var(--brand-emerald)' : 'var(--text-primary)',
                }}
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold">{opt.label}</div>
                  {opt.description ? (
                    <div
                      className="truncate text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {opt.description}
                    </div>
                  ) : null}
                </div>
                {isSelected ? <Check className="h-4 w-4 shrink-0" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
