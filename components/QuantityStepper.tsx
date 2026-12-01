"use client";

/**
 * components/QuantityStepper.tsx
 *
 * Purpose: a small reusable control for choosing a quantity: a minus button,
 * a number box, and a plus button. Used on the product page and on the
 * checkout page so quantities behave the same everywhere.
 *
 * "use client" is needed because it reacts to clicks and typing.
 */

// Shared limits and the helper that keeps a number inside them.
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  clampQuantity,
} from "@/context/CartContext";

// What the parent component gives to the stepper.
type QuantityStepperProps = {
  // The current quantity.
  value: number;
  // Called with the new quantity whenever the user changes it.
  onChange: (quantity: number) => void;
  // Name used to describe the control to screen readers, e.g. "Mango".
  label: string;
  // Most the user may choose (how many are in stock); defaults to MAX_QUANTITY.
  max?: number;
};

// The stepper component.
export default function QuantityStepper({
  value,
  onChange,
  label,
  max = MAX_QUANTITY,
}: QuantityStepperProps) {
  // The real upper limit (stock can be lower than the site-wide maximum).
  const upper = Math.max(MIN_QUANTITY, Math.min(MAX_QUANTITY, max));
  return (
    // `quantity-stepper` class lays the three parts out in a row.
    <div className="quantity-stepper">
      {/* Minus button: lowers the quantity by one (never below the minimum).
          `type="button"` stops it from submitting a surrounding form. */}
      <button
        type="button"
        className="button quantity-button"
        aria-label={`Decrease quantity of ${label}`}
        onClick={() => onChange(clampQuantity(value - 1, upper))}
        disabled={value <= MIN_QUANTITY}
      >
        −
      </button>
      {/* Number box: the user can also type a quantity directly. */}
      <input
        type="number"
        className="quantity-input"
        aria-label={`Quantity of ${label}`}
        min={MIN_QUANTITY}
        max={upper}
        value={value}
        onChange={(event) => onChange(clampQuantity(Number(event.target.value), upper))}
      />
      {/* Plus button: raises the quantity by one (never above the maximum). */}
      <button
        type="button"
        className="button quantity-button"
        aria-label={`Increase quantity of ${label}`}
        onClick={() => onChange(clampQuantity(value + 1, upper))}
        disabled={value >= upper}
      >
        +
      </button>
    </div>
  );
}
