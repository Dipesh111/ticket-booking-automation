/** Writes an amount the way the app shows it, for example 1500 as ₹1,500. */
export function rupees(amount: number): string {
  const decimals = Number.isInteger(amount) ? 0 : 2;
  return (
    '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  );
}
