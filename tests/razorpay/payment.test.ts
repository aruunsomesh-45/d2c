import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { toPaise, verifyPaymentSignature } from "@/lib/razorpay/payment";

// Independent reference: the HMAC-SHA256 scheme Razorpay documents, computed here without the code under test.
const sign = (orderId: string, paymentId: string, secret: string) =>
  createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

const SECRET = "test_secret_key_123";
const ORDER = "order_TestOrder0001";
const PAYMENT = "pay_TestPayment0001";

describe("toPaise", () => {
  it.each([
    ["1299.00", 129900],
    ["1299", 129900],
    ["1299.5", 129950],
    ["0.99", 99],
    ["0", 0],
    ["12345.67", 1234567],
  ])("converts %s to %i paise", (input, expected) => {
    expect(toPaise(input)).toBe(expected);
  });

  it.each(["", "abc", "-5.00", "1,299.00", "12.345", "NaN"])("rejects malformed amount %j", (input) => {
    expect(() => toPaise(input)).toThrow(/Invalid money amount/);
  });
});

describe("verifyPaymentSignature", () => {
  it("accepts a signature computed with the same secret over order|payment", () => {
    expect(verifyPaymentSignature(ORDER, PAYMENT, sign(ORDER, PAYMENT, SECRET), SECRET)).toBe(true);
  });

  it("agrees with the independent HMAC for a fixed vector", () => {
    const vector = sign("order_A", "pay_B", "secret");
    expect(vector).toHaveLength(64);
    expect(verifyPaymentSignature("order_A", "pay_B", vector, "secret")).toBe(true);
  });

  it("rejects when the payment ID was altered", () => {
    expect(verifyPaymentSignature(ORDER, "pay_Forged", sign(ORDER, PAYMENT, SECRET), SECRET)).toBe(false);
  });

  it("rejects when the order ID was altered", () => {
    expect(verifyPaymentSignature("order_Other", PAYMENT, sign(ORDER, PAYMENT, SECRET), SECRET)).toBe(false);
  });

  it("rejects a signature made with a different secret", () => {
    expect(verifyPaymentSignature(ORDER, PAYMENT, sign(ORDER, PAYMENT, "wrong"), SECRET)).toBe(false);
  });

  it("rejects a signature of the wrong length without throwing", () => {
    expect(verifyPaymentSignature(ORDER, PAYMENT, "abc", SECRET)).toBe(false);
  });

  it("rejects empty inputs", () => {
    expect(verifyPaymentSignature("", PAYMENT, sign(ORDER, PAYMENT, SECRET), SECRET)).toBe(false);
    expect(verifyPaymentSignature(ORDER, PAYMENT, "", SECRET)).toBe(false);
    expect(verifyPaymentSignature(ORDER, PAYMENT, sign(ORDER, PAYMENT, ""), "")).toBe(false);
  });
});
