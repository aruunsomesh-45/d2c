import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { adminGraphql } from "@/lib/shopify/admin";

const send = vi.fn<typeof fetch>();
const token = (access_token: string) => Response.json({ access_token, expires_in: 86399 });
const request = () => adminGraphql("{shop{name}}", {}, send);
beforeEach(() => {
  send.mockReset();
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "fixture.myshopify.com");
  vi.stubEnv("SHOPIFY_CLIENT_ID", expect.getState().currentTestName!);
  vi.stubEnv("SHOPIFY_CLIENT_SECRET", "fixture");
});
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

it("shares token exchange and refreshes before expiry", async () => {
  vi.useFakeTimers();
  send.mockResolvedValueOnce(token("one")).mockResolvedValueOnce(Response.json({ data: {} }))
    .mockResolvedValueOnce(Response.json({ data: {} })).mockResolvedValueOnce(token("two"))
    .mockResolvedValueOnce(Response.json({ data: {} }));
  await Promise.all([request(), request()]);
  expect(send).toHaveBeenCalledTimes(3);
  expect(send.mock.calls[0][0]).toBe("https://fixture.myshopify.com/admin/oauth/access_token");
  expect(String(send.mock.calls[0][1]?.body)).toContain("grant_type=client_credentials");
  vi.advanceTimersByTime(86200 * 1000);
  await request();
  expect(new Headers(send.mock.calls[4][1]?.headers).get("X-Shopify-Access-Token")).toBe("two");
});

it("renews once on 401 and stops on repeated rejection", async () => {
  send.mockResolvedValueOnce(token("first")).mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(token("second")).mockResolvedValueOnce(new Response(null, { status: 401 }));
  await expect(request()).rejects.toThrow("401");
  expect(send).toHaveBeenCalledTimes(4);
});

it("keeps failed exchange details private and allows later recovery", async () => {
  send.mockResolvedValueOnce(new Response("fixture", { status: 400 })).mockResolvedValueOnce(token("valid"))
    .mockResolvedValueOnce(Response.json({ data: {} }));
  await expect(request()).rejects.toThrow(/^Shopify token exchange failed \(400\)$/);
  await expect(request()).resolves.toEqual({});
});
