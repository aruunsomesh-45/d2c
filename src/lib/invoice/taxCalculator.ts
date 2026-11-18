/**
 * Indian Goods & Services Tax (GST) Calculator for JuztMirrors
 * Registered State: Karnataka (State Code 29)
 * Standard GST Rate for Optical Acrylic / Decorative Mirrors: 18%
 */

export const SELLER_STATE_CODE = "29"; // Karnataka

export const STATE_CODE_MAP: Record<string, string> = {
  karnataka: "29",
  maharashtra: "27",
  delhi: "07",
  "tamil nadu": "33",
  telangana: "36",
  haryana: "06",
  "uttar pradesh": "09",
  "west bengal": "19",
  gujarat: "24",
  rajasthan: "08",
  kerala: "32",
  andhra_pradesh: "37",
  "andhra pradesh": "37",
  punjab: "03",
  goa: "30",
  assam: "18",
  bihar: "10",
  chandigarh: "04",
  chhattisgarh: "22",
  jharkhand: "20",
  "madhya pradesh": "23",
  odisha: "21",
  uttarakhand: "05",
};

export function resolveStateCode(stateNameOrCode?: string): string {
  if (!stateNameOrCode) return "29";
  const clean = stateNameOrCode.trim().toLowerCase();

  // If already a 2-digit number
  if (/^\d{2}$/.test(clean)) {
    return clean;
  }

  return STATE_CODE_MAP[clean] || "00"; // 00 indicates inter-state other
}

export function isInterStateSupply(destinationStateCode: string): boolean {
  return destinationStateCode !== SELLER_STATE_CODE;
}

export interface TaxComputationResult {
  taxableAmount: number;
  taxRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  lineTotal: number;
}

export function computeLineTax(
  unitPrice: number,
  quantity: number,
  discount: number,
  isInterState: boolean,
  taxRate: number = 0.18
): TaxComputationResult {
  const gross = unitPrice * quantity;
  const taxableAmount = Math.max(0, gross - discount);

  if (isInterState) {
    const igst = Math.round(taxableAmount * taxRate * 100) / 100;
    return {
      taxableAmount,
      taxRate,
      cgst: 0,
      sgst: 0,
      igst,
      totalTax: igst,
      lineTotal: taxableAmount + igst,
    };
  } else {
    const halfRate = taxRate / 2;
    const cgst = Math.round(taxableAmount * halfRate * 100) / 100;
    const sgst = Math.round(taxableAmount * halfRate * 100) / 100;
    const totalTax = cgst + sgst;
    return {
      taxableAmount,
      taxRate,
      cgst,
      sgst,
      igst: 0,
      totalTax,
      lineTotal: taxableAmount + totalTax,
    };
  }
}

/**
 * Standard Indian Rupee currency formatter (e.g. ₹1,999.00 or ₹1,999)
 */
export function formatINR(amount: number, showDecimals: boolean = true): string {
  if (isNaN(amount)) return "₹0";
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);

  return formatted;
}
