const { spawnSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");
const cliEnv = {...process.env,CI:"1",VERCEL_TELEMETRY_DISABLED:"1"};
require("@next/env").loadEnvConfig(process.cwd(), false);
const project = JSON.parse(fs.readFileSync(".vercel/project.json","utf8"));
if (project.projectName !== "d2c") throw new Error("Unexpected Vercel project");
const cli = process.platform === "win32"
  ? path.join(process.env.APPDATA,"npm/node_modules/vercel/dist/vc.js")
  : require.resolve("vercel/dist/vc.js");
function vercel(args, input) {
  const result = spawnSync(process.execPath,[cli,...args],{input,encoding:"utf8",windowsHide:true,timeout:120000,
    env:cliEnv});
  if (result.status !== 0) throw new Error("Vercel command failed: "+args.slice(0,3).join(" "));
  return result.stdout;
}
const origin="www.juztmirrors.in";
const deployment=JSON.parse(vercel(["api","/v13/deployments/"+origin+"?teamId="+encodeURIComponent(project.orgId)]));
if (deployment.projectId!==project.projectId || deployment.target!=="production") throw new Error("Verify linked production project");
const listing=JSON.parse(vercel(["env","ls","production","--json"]));
const names = new Set((listing.envs??listing).map(item=>item.key));
const required=["SHOPIFY_CLIENT_ID","SHOPIFY_CLIENT_SECRET","INVOICE_SECURITY_SECRET","SHADOWFAX_API_TOKEN","SHADOWFAX_BASE_URL","GOOGLE_SHEETS_WEBHOOK_URL","RAZORPAY_KEY_ID","RAZORPAY_KEY_SECRET","RAZORPAY_WEBHOOK_SECRET","NEXT_PUBLIC_SHOPIFY_API_VERSION","NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN","NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN"];
const missing=required.filter(name=>!names.has(name));
if(missing.some(name=>!process.env[name]?.trim())) throw new Error("Missing required local values");
console.log("Missing production keys:",missing.join(", ") || "none");
if(process.argv.includes("--apply")){
  for(const key of missing){
    vercel(["env","add",key,"production","--yes",...(key.startsWith("NEXT_PUBLIC_")?[]:["--sensitive"])],process.env[key].trim());
    console.log("Added",key);
  }
}
