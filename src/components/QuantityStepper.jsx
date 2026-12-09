import { MAX_QUANTITY } from '../../shared/settings.js';

export default function QuantityStepper({ value, onChange, size = 'normal' }) {
  return (
    <div className={`stepper stepper-${size}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
