// Read-only checks against the public site or a local production build.
const origin = process.argv.includes("--local") ? "http://127.0.0.1:3148" : "https://www.juztmirrors.in";
async function check(path) {
  try {
    const response = await fetch(origin + path, {
      redirect: "error", signal: AbortSignal.timeout(20000),
      ...(path === "/api/track/order" && {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({orderNumber:"#1005"}),
      }),
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    if (path === "/api/track/order") {
      const result = await response.json();
      if (result.found !== true || !result.status || Object.keys(result).some(k => !["found","status"].includes(k)))
        throw new Error("Unexpected public order status response");
    } else if (path === "/api/offers") {
      const {offers} = await response.json();
      if (!Array.isArray(offers) || !offers.length || offers.some(o => !o.code))
        throw new Error("Expected at least one public offer");
    } else if (!response.headers.get("content-type")?.includes("text/html")) {
      throw new Error("Expected HTML");
    }
    console.log("PASS", path);
  } catch (error) {
    console.error("FAIL", path, error.message);
    process.exitCode = 1;
  }
}
Promise.all(["/", "/products/diet-coke-mirror", "/checkout", "/orders", "/track", "/api/offers", "/api/track/order"].map(check));
