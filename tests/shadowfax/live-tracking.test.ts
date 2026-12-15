import { loadEnvConfig } from "@next/env";
import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/track/route";
import { isShadowfaxAwb, shadowfaxConfigured } from "@/lib/shadowfax/track";

it.runIf(process.env.RUN_SHADOWFAX_LIVE_TEST === "1")("reads an existing AWB from the real Shadowfax API", async () => {
  // Next normally ignores .env.local in test mode. Opt into development env files for this live, read-only check.
  vi.stubEnv("NODE_ENV", "development");
  try {
    loadEnvConfig(process.cwd(), true);
  } finally {
    vi.unstubAllEnvs();
  }

  const awb = process.env.SHADOWFAX_TEST_AWB?.trim() ?? "";
  if (!shadowfaxConfigured() || !isShadowfaxAwb(awb)) {
    throw new Error("Configure SHADOWFAX_API_TOKEN, SHADOWFAX_BASE_URL and a matching SHADOWFAX_TEST_AWB before running the live test.");
  }
  const response = await GET(new Request(`http://localhost/api/track?awb=${encodeURIComponent(awb)}`));
  expect(response.status, "Live tracking must return HTTP 200 for a valid AWB in the configured environment.").toBe(200);
  const result = await response.json();
  expect(result).toMatchObject({ found: true, awb: awb.toUpperCase(), company: "Shadowfax", status: expect.stringMatching(/\S/), scans: expect.any(Array) });
}, 15_000);
