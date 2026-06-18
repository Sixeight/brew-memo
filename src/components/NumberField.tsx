export function NumberField({
  helperText,
  label,
  max,
  min,
  onChange,
  step,
  unit,
  value,
}: {
  helperText?: string;
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  unit: string;
  value: number;
}) {
  function changeBy(delta: number) {
    onChange(value + delta);
  }

  return (
    <label className="field">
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
          max={max}
          min={min}
          step={step}
          type="number"
          value={value}
          onChange={(event) => {
            const nextValue = event.currentTarget.valueAsNumber;

            if (!Number.isNaN(nextValue)) {
              onChange(nextValue);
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
    </label>
  );
}
