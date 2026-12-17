import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";

it("the Sheets receiver authenticates, neutralizes formula input and deduplicates deliveries", () => {
  const rows: string[][] = [];
  const sheet = {
    appendRow: (row:string[])=>rows.push(row),
    getLastRow:()=>rows.length,
    getLastColumn:()=>rows[0]?.length ?? 0,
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

it("links the original Instagram trial to the paid order and tolerates duplicate events",()=>{
  const tabs:Record<string,string[][]> = {"Instagram Mirrors":[],"Paid Orders":[]};
  const file = {getSheetByName:(name:string)=>{
    const rows = tabs[name];
    return {
      appendRow:(row:string[])=>rows.push(row), getLastRow:()=>rows.length,getLastColumn:()=>rows[0].length,
      getRange:(r:number,c:number)=>({
        setValues:([values]:string[][])=>rows[r-1].splice(c-1,values.length,...values),
        createTextFinder:(key:string)=>({matchEntireCell:()=>({findNext:()=>{
          const index = rows.findIndex(row=>row[0]===key);
          return index<0 ? null : {getRow:()=>index+1};
        }})}),
      })
    };
  }};
  const receive = runInNewContext(readFileSync("scripts/paid-orders.gs","utf8")+"\ndoPost",{
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>"test"})},
    ContentService:{MimeType:{JSON:"json"},createTextOutput:(s:string)=>({setMimeType:()=>JSON.parse(s)})},
    LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>{}})},
    SpreadsheetApp:{openById:()=>file,flush:()=>{}},
  });
  const deliver=(source:string)=>receive({postData:{contents:JSON.stringify({secret:"test",source,
    orderId:"45",orderNumber:"#1045",designId:"des_"+"a".repeat(32),instagramHandle:"private",followUp:false})}});
  for (const event of ["instagram-generated","paid-order","paid-order","instagram-generated"])
    expect(deliver(event).ok).toBe(true);
  expect(tabs["Paid Orders"]).toHaveLength(2);
  expect(tabs["Instagram Mirrors"]).toHaveLength(2);
  expect(tabs["Instagram Mirrors"][1].slice(3)).toEqual(["","","No","paid","'#1045"]);
});
