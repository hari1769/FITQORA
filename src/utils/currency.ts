/**
 * Formats a numeric value in Indian Rupees (INR) using the en-IN locale.
 */
export function formatINR(
  amount: number,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatterOptions: Intl.NumberFormatOptions = {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: options?.minimumFractionDigits ?? 2,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
  };

  return new Intl.NumberFormat("en-IN", formatterOptions).format(safeAmount);
}

/**
 * Formats whole-rupee currency amounts without decimal paise.
 */
export function formatINRWhole(amount: number): string {
  return formatINR(amount, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
