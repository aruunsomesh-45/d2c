const {spawnSync}=require("node:child_process");
const mode=process.argv[2];
if(!["payment","shipping"].includes(mode)) throw new Error("Use payment or shipping");
const run=spawnSync(process.execPath,["node_modules/vitest/vitest.mjs","run","tests/payments/sandbox.test.ts"],{env:{...process.env,JM_SANDBOX:mode},stdio:"inherit"});
process.exitCode=run.status??1;
