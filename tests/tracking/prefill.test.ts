import { describe, it, expect } from "vitest";
import { orderDigits, trackingLinkFor, orderFromSearch } from "@/lib/tracking/prefill";

describe("order number helpers", () => {
  it.each([
    ["#1042", "1042"],
    ["1042", "1042"],
    [" #1042 ", "1042"],
  ])("reads %j as %s", (raw, digits) => {
    expect(orderDigits(raw)).toBe(digits);
  });

  it.each(["", "12", "1042a", "1042 OR 1=1", "../1042", "<script>", null, undefined])("refuses %j", (raw) => {
    expect(orderDigits(raw as string | null)).toBeNull();
  });
});

describe("tracking link after checkout", () => {
  it("links to the track page with only the order number", () => {
    expect(trackingLinkFor("#1042")).toBe("/track?order=1042");
  });

  it("falls back to the plain track page for an odd order name", () => {
    expect(trackingLinkFor("weird")).toBe("/track");
  });

  it("never puts an email or address in the link", () => {
    expect(trackingLinkFor("#1042")).not.toMatch(/@|%40|address/i);
  });
});

describe("prefill from the URL", () => {
  it("reads the order number from the query string", () => {
    expect(orderFromSearch("?order=1042")).toBe("1042");
  });

  it("ignores a missing or invalid value", () => {
    expect(orderFromSearch("")).toBeNull();
    expect(orderFromSearch("?order=abc")).toBeNull();
    expect(orderFromSearch("?order=1042%20OR%201%3D1")).toBeNull();
  });
});
