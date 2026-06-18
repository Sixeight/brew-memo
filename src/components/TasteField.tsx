export function TasteField({
  ariaLabel,
  checked,
  label,
  onChange,
}: {
  ariaLabel?: string;
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="taste-field">
      <input
        aria-label={ariaLabel || label}
        checked={checked}
        type="checkbox"
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
