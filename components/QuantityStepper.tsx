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
};

// The stepper component.
export default function QuantityStepper({
  value,
  onChange,
  label,
}: QuantityStepperProps) {
  return (
    // `quantity-stepper` class lays the three parts out in a row.
    <div className="quantity-stepper">
      {/* Minus button: lowers the quantity by one (never below the minimum).
          `type="button"` stops it from submitting a surrounding form. */}
      <button
        type="button"
        className="button quantity-button"
        aria-label={`Decrease quantity of ${label}`}
        onClick={() => onChange(clampQuantity(value - 1))}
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
        max={MAX_QUANTITY}
        value={value}
        onChange={(event) => onChange(clampQuantity(Number(event.target.value)))}
      />
      {/* Plus button: raises the quantity by one (never above the maximum). */}
      <button
        type="button"
        className="button quantity-button"
        aria-label={`Increase quantity of ${label}`}
        onClick={() => onChange(clampQuantity(value + 1))}
        disabled={value >= MAX_QUANTITY}
      >
        +
      </button>
    </div>
  );
}
