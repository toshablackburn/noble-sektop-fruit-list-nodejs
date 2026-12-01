/**
 * lib/cardChecks.ts
 *
 * Purpose: small helper functions for the DEMO checkout form: they tidy up
 * what the user types into the card fields and check that it looks valid.
 *
 * Important: this is only a format check. No payment is processed, and none of
 * these functions store, log or send card data anywhere.
 */

// Keeps only the digits of a string ("4242 4242" -> "42424242"), and cuts it
// to `maxLength` digits.
export function onlyDigits(value: string, maxLength: number): string {
  // Remove everything that is not 0-9, then trim to the allowed length.
  return value.replace(/\D/g, "").slice(0, maxLength);
}

// Shows a card number in groups of four ("4242424242424242" -> "4242 4242 4242 4242").
export function formatCardNumber(digits: string): string {
  // Insert a space after every 4 digits, then drop a trailing space.
  return digits.replace(/(\d{4})/g, "$1 ").trim();
}

// Shows an expiry date as MM/YY ("1228" -> "12/28"); adds the slash once
// more than two digits have been typed.
export function formatExpiry(digits: string): string {
  // Two digits or fewer: no slash yet.
  if (digits.length <= 2) return digits;
  // Otherwise month, slash, then the year digits.
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// Luhn check: the standard checksum every real card number passes. It catches
// most typing mistakes. `digits` must contain digits only.
export function passesLuhnCheck(digits: string): boolean {
  // Running total of the checksum.
  let sum = 0;
  // Every second digit from the right is doubled.
  let double = false;
  // Walk through the digits from right to left.
  for (let index = digits.length - 1; index >= 0; index--) {
    // Current digit as a number.
    let digit = Number(digits[index]);
    if (double) {
      // Doubling a digit above 4 gives two digits; subtracting 9 adds them up.
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    // Alternate between doubling and not doubling.
    double = !double;
  }
  // A valid number's total is a multiple of 10 (and there must be digits).
  return digits.length > 0 && sum % 10 === 0;
}

// Checks an MM/YY expiry (digits only, e.g. "1228") is a real month that has
// not passed yet.
export function isValidExpiry(digits: string): boolean {
  // Needs exactly four digits: two for the month, two for the year.
  if (digits.length !== 4) return false;
  // Month is the first two digits, year the last two (2028 -> "28").
  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2));
  // Months go from 1 to 12.
  if (month < 1 || month > 12) return false;
  // A card works through the END of its expiry month, so compare against the
  // first moment of the following month. (JS months count from 0, so passing
  // `month` as-is means "the next month".)
  const firstMomentAfterExpiry = new Date(year, month, 1);
  // Valid only if that moment is still in the future.
  return firstMomentAfterExpiry.getTime() > Date.now();
}
