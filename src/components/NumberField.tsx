import { useState } from "react";

export function NumberField({
  helperText,
  highlighted = false,
  label,
  max,
  min,
  onChange,
  step,
  unit,
  value,
}: {
  helperText?: string;
  highlighted?: boolean;
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  unit: string;
  value: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft ?? String(value);

  function changeBy(delta: number) {
    setDraft(null);
    onChange(value + delta);
  }

  function commitDraft(raw: string) {
    if (raw.trim() === "") {
      setDraft(null);
      return;
    }

    const nextValue = Number(raw);

    if (!Number.isNaN(nextValue)) {
      onChange(nextValue);
    }

    setDraft(null);
  }

  return (
    <div className={highlighted ? "field field-highlighted" : "field"}>
      <span>{label}</span>
      <div className="number-input">
        <button
          aria-label={`${label}を減らす`}
          className="stepper-button"
          type="button"
          disabled={value <= min}
          onClick={() => changeBy(-step)}
        >
          -
        </button>
        <input
          aria-label={label}
          inputMode="numeric"
          type="text"
          value={displayValue}
          onBlur={() => commitDraft(draft ?? String(value))}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onFocus={() => setDraft(String(value))}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
        />
        <button
          aria-label={`${label}を増やす`}
          className="stepper-button"
          type="button"
          disabled={value >= max}
          onClick={() => changeBy(step)}
        >
          +
        </button>
        {unit ? <span>{unit}</span> : null}
      </div>
      <small className="field-help" aria-hidden={!helperText}>
        {helperText || "\u00a0"}
      </small>
    </div>
  );
}
