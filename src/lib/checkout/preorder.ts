// Pre-orders: products tagged "preorder" are paid as a deposit now (40% of the price). The balance (60%) is collected
// later. Other products are paid in full. Amounts are whole paise.

export const PREORDER_DEPOSIT_PERCENT = 40;

export interface PricedLine {
  unitPaise: number;
  quantity: number;
  preorder: boolean;
}

/** Deposit due now for the whole cart: 40% of each pre-order line, 100% of the rest. */
export function depositPaise(lines: PricedLine[]): number {
  return lines.reduce((sum, l) => {
    const lineTotal = l.unitPaise * l.quantity;
    return sum + (l.preorder ? Math.round((lineTotal * PREORDER_DEPOSIT_PERCENT) / 100) : lineTotal);
  }, 0);
}

export function hasPreorder(lines: PricedLine[]): boolean {
  return lines.some((l) => l.preorder);
}

/** Balance still to be collected for pre-order lines (the full cart total minus the deposit). */
export function balancePaise(lines: PricedLine[]): number {
  const full = lines.reduce((sum, l) => sum + l.unitPaise * l.quantity, 0);
  return full - depositPaise(lines);
}
