import { useState, useMemo, useCallback } from "react";
import { ChevronDown, X } from "lucide-react";

interface FilterDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  multi?: boolean;
}

export function FilterDropdown({ label, options, selected, onChange, multi = true }: FilterDropdownProps) {
  const [open, setOpen] = useState(false);

  const handleToggle = useCallback(
    (val: string) => {
      if (multi) {
        if (selected.includes(val)) {
          onChange(selected.filter((s) => s !== val));
        } else {
          onChange([...selected, val]);
        }
      } else {
        onChange([val]);
        setOpen(false);
      }
    },
    [selected, onChange, multi]
  );

  const displayText = useMemo(() => {
    if (selected.length === 0) return label;
    if (selected.length === 1) return selected[0];
    return `${label} (${selected.length})`;
  }, [label, selected]);

  const isActive = selected.length > 0;

  return (
    <div className="relative">
      <button
        className="dash-filter-btn"
        onClick={() => setOpen(!open)}
        style={isActive ? { background: '#bbf2ff', color: '#073763', borderColor: '#073763' } : undefined}
      >
        <span className="truncate max-w-[120px]" style={isActive ? { color: '#073763' } : undefined}>{displayText}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-60" style={isActive ? { color: '#073763' } : undefined} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 bg-card border border-border rounded-lg shadow-lg min-w-[200px] max-h-[300px] overflow-auto">
            {selected.length > 0 && (
              <button
                className="w-full text-left px-3 py-2 text-xs text-accent hover:bg-muted transition-colors border-b border-border font-body"
                onClick={() => {
                  onChange([]);
                  setOpen(false);
                }}
              >
                Clear selection
              </button>
            )}
            {options.map((opt) => (
              <label
                key={opt}
                className="flex items-center gap-2 px-3 py-2 hover:bg-muted cursor-pointer transition-colors text-sm font-body"
              >
                <input
                  type={multi ? "checkbox" : "radio"}
                  checked={selected.includes(opt)}
                  onChange={() => handleToggle(opt)}
                  className="accent-primary"
                />
                <span className="text-foreground">{opt}</span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
