export function RangeField({
  highlighted = false,
  label,
  max,
  min,
  onChange,
  step,
  unit,
  value,
}: {
  highlighted?: boolean;
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  unit: string;
  value: number;
}) {
  return (
    <label
      className={
        highlighted ? "field range-field field-highlighted" : "field range-field"
      }
    >
      <span>{label}</span>
      <input
        aria-label={label}
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        onChange={(event) => {
          const nextValue = event.currentTarget.valueAsNumber;

          if (!Number.isNaN(nextValue)) {
            onChange(nextValue);
          }
        }}
      />
      <strong>
        {value} {unit}
      </strong>
    </label>
  );
}
