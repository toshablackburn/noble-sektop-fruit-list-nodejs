"use client";

/**
 * components/CheckoutView.tsx
 *
 * Purpose: everything on the checkout page: the items in the cart (with
 * editable quantities), the order total, and the card form.
 *
 * DEMO ONLY: submitting the form checks the format of the fields and then
 * shows an "order placed" message. Card details are never saved, logged or
 * sent anywhere (no network request is made, nothing goes in the URL), the
 * form fields are cleared on submit, and the cart is emptied. A payment
 * provider has not been chosen yet.
 *
 * "use client" is needed because it uses the cart, form state and click events.
 */

// Form state (what the user typed, errors, and whether the order was placed).
import { useState, type FormEvent } from "react";
// Next.js image and link components.
import Image from "next/image";
import Link from "next/link";
// The cart and its actions.
import { useCart } from "@/context/CartContext";
// Shared quantity control.
import QuantityStepper from "@/components/QuantityStepper";
// The Fruit type only (type imports are erased at build time, so no database
// code is pulled into the browser).
import type { Fruit } from "@/data/fruits";
// Price formatter ($4.50).
import { formatPrice } from "@/lib/formatPrice";
// Helpers that tidy and check the card fields.
import {
  formatCardNumber,
  formatExpiry,
  isValidExpiry,
  onlyDigits,
  passesLuhnCheck,
} from "@/lib/cardChecks";

// The error message (if any) for each form field.
type FormErrors = {
  name?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
};

// The checkout component.
// `fruits` is the full list loaded from the database by the checkout page
// (a browser component cannot query the database itself); it is used to turn
// cart lines into names, prices and images.
export default function CheckoutView({ fruits }: { fruits: Fruit[] }) {
  // Cart contents and the actions to change them.
  const { items, setQuantity, removeItem, clearCart } = useCart();

  // What the user has typed so far. Card fields hold DIGITS ONLY; they are
  // formatted for display below. These live only in this component's memory.
  const [name, setName] = useState("");
  const [cardDigits, setCardDigits] = useState("");
  const [expiryDigits, setExpiryDigits] = useState("");
  const [cvc, setCvc] = useState("");
  // Messages shown under fields that failed the check.
  const [errors, setErrors] = useState<FormErrors>({});
  // After a successful (demo) order: the total that was "paid"; null before.
  const [orderTotal, setOrderTotal] = useState<number | null>(null);

  // Turn each cart line into the full fruit info, skipping any unknown ids.
  const lines = items.flatMap((item) => {
    // Find the fruit in the list passed in by the page.
    const fruit = fruits.find((f) => f.id === item.fruitId);
    return fruit ? [{ fruit, quantity: item.quantity }] : [];
  });

  // Order total in dollars. Work in whole cents so decimals never drift
  // (for example 0.1 + 0.2), then convert back to dollars.
  const totalCents = lines.reduce(
    (sum, line) => sum + Math.round(line.fruit.price * 100) * line.quantity,
    0,
  );
  const total = totalCents / 100;

  // Runs when the user presses "Place order".
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Stop the browser from sending the form anywhere (this keeps card data
    // out of the URL and off the network).
    event.preventDefault();

    // Collect an error message for every field that fails its check.
    const newErrors: FormErrors = {};
    if (name.trim() === "") {
      newErrors.name = "Enter the name on the card.";
    }
    if (
      cardDigits.length < 13 ||
      cardDigits.length > 19 ||
      !passesLuhnCheck(cardDigits)
    ) {
      newErrors.cardNumber = "Enter a valid card number (13 to 19 digits).";
    }
    if (!isValidExpiry(expiryDigits)) {
      newErrors.expiry = "Enter a valid future date as MM/YY.";
    }
    if (cvc.length < 3 || cvc.length > 4) {
      newErrors.cvc = "Enter the 3 or 4 digit security code.";
    }
    setErrors(newErrors);

    // Any errors: stop here and let the user fix them.
    if (Object.keys(newErrors).length > 0) return;

    // Success (demo): remember the total for the confirmation message, wipe
    // the card details from memory, and empty the cart.
    setOrderTotal(total);
    setName("");
    setCardDigits("");
    setExpiryDigits("");
    setCvc("");
    clearCart();
  }

  // After the demo order was placed: show a confirmation instead of the form.
  if (orderTotal !== null) {
    return (
      <section className="order-confirmation" role="status">
        <h2 className="order-confirmation-title">Order placed (demo)</h2>
        <p>
          Thank you! This was a demo order for {formatPrice(orderTotal)}. No
          payment was taken and no card details were saved.
        </p>
        <Link href="/" className="button button-primary">
          Back to the fruits
        </Link>
      </section>
    );
  }

  // Empty cart: nothing to check out.
  if (lines.length === 0) {
    return (
      <section className="checkout-empty">
        <p>Your cart is empty.</p>
        <Link href="/" className="button button-primary">
          Browse the fruits
        </Link>
      </section>
    );
  }

  return (
    <div className="checkout-layout">
      {/* ---- Items in the cart ---- */}
      <section className="checkout-items" aria-label="Items in your cart">
        {lines.map((line) => (
          // One block per cart line (not a bullet list).
          <div key={line.fruit.id} className="checkout-item">
            {/* Small fruit picture */}
            <Image
              src={line.fruit.image}
              alt={line.fruit.name}
              width={120}
              height={120}
              className="checkout-item-image"
            />
            {/* Name, unit price and line total */}
            <div className="checkout-item-info">
              <h2 className="checkout-item-name">{line.fruit.name}</h2>
              <p>{formatPrice(line.fruit.price)} each</p>
              <p className="checkout-item-total">
                {formatPrice(
                  (Math.round(line.fruit.price * 100) * line.quantity) / 100,
                )}
              </p>
            </div>
            {/* Change the quantity or remove the item */}
            <div className="checkout-item-controls">
              <QuantityStepper
                value={line.quantity}
                onChange={(quantity) =>
                  setQuantity(line.fruit.id, quantity, line.fruit.quantity)
                }
                label={line.fruit.name}
                max={line.fruit.quantity}
              />
              <button
                type="button"
                className="button"
                onClick={() => removeItem(line.fruit.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {/* Order total */}
        <p className="checkout-total">Total: {formatPrice(total)}</p>
      </section>

      {/* ---- Card form ---- */}
      <form className="checkout-form" onSubmit={handleSubmit} noValidate>
        <h2 className="checkout-form-title">Payment</h2>

        {/* Warning so nobody types a real card number into a demo */}
        <p className="demo-notice">
          DEMO ONLY: do not enter a real card number. Nothing is saved or sent
          anywhere. Use a test number such as 4242 4242 4242 4242.
        </p>

        {/* Name on card */}
        <div className="field">
          <label htmlFor="card-name">Name on card</label>
          <input
            id="card-name"
            type="text"
            autoComplete="cc-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
          />
          {errors.name && (
            <p className="field-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        {/* Card number (digits only, shown in groups of four) */}
        <div className="field">
          <label htmlFor="card-number">Card number</label>
          <input
            id="card-number"
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={formatCardNumber(cardDigits)}
            onChange={(event) =>
              setCardDigits(onlyDigits(event.target.value, 19))
            }
            aria-invalid={errors.cardNumber ? true : undefined}
          />
          {errors.cardNumber && (
            <p className="field-error" role="alert">
              {errors.cardNumber}
            </p>
          )}
        </div>

        {/* Expiry and security code side by side */}
        <div className="field-row">
          <div className="field">
            <label htmlFor="card-expiry">Expiry (MM/YY)</label>
            <input
              id="card-expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={formatExpiry(expiryDigits)}
              onChange={(event) =>
                setExpiryDigits(onlyDigits(event.target.value, 4))
              }
              aria-invalid={errors.expiry ? true : undefined}
            />
            {errors.expiry && (
              <p className="field-error" role="alert">
                {errors.expiry}
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="card-cvc">Security code</label>
            <input
              id="card-cvc"
              type="text"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              value={cvc}
              onChange={(event) => setCvc(onlyDigits(event.target.value, 4))}
              aria-invalid={errors.cvc ? true : undefined}
            />
            {errors.cvc && (
              <p className="field-error" role="alert">
                {errors.cvc}
              </p>
            )}
          </div>
        </div>

        {/* Submit (demo) */}
        <button type="submit" className="button button-primary">
          Place order ({formatPrice(total)})
        </button>
      </form>
    </div>
  );
}
