import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";

it("the Sheets receiver authenticates, neutralizes formula input and deduplicates deliveries", () => {
  const rows: string[][] = [];
  const sheet = {
    appendRow: (row:string[])=>rows.push(row),
    getLastRow:()=>rows.length,
    getRange:()=>({createTextFinder:(key:string)=>({matchEntireCell:()=>({findNext:()=>rows.find(r=>r[0]===key)})})}),
  };
  const receive = runInNewContext(readFileSync("scripts/paid-orders.gs","utf8")+"\ndoPost",{
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>"test-secret"})},
    ContentService:{MimeType:{JSON:"json"},createTextOutput:(s:string)=>({setMimeType:()=>JSON.parse(s)})},
    LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>{}})},
    SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush:()=>{}},
  });
  const deliver=(secret:string)=>receive({postData:{contents:JSON.stringify({secret,source:"paid-order",orderId:"45",name:"=demo"})}});
  expect(deliver("incorrect").ok).toBe(false);
  expect(rows).toHaveLength(0);
  expect(deliver("test-secret").ok).toBe(true);
  expect(deliver("test-secret").ok).toBe(true);
  expect(rows).toHaveLength(2);
  expect(rows[1][0]).toBe("shopify-45");
  expect(rows[1][3]).toBe("'=demo");
});
