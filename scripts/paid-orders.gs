// Deploy as a separate Apps Script web app. Script properties: SHEET_ID and ORDERS_SECRET.
function doPost(e) {
  const reply = ok => ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
  const props = PropertiesService.getScriptProperties();
  const order = JSON.parse(e.postData.contents);
  if (!order.secret || order.secret !== props.getProperty("ORDERS_SECRET") ||
      order.source !== "paid-order" || !/^\d+$/.test(order.orderId)) return reply(false);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const file = SpreadsheetApp.openById(props.getProperty("SHEET_ID"));
    const sheet = file.getSheetByName("Paid Orders") || file.insertSheet("Paid Orders");
    const columns = ["idempotencyKey","orderNumber","timestamp","name","email","phone","city","state",
      "pincode","currency","amount","discount","items","razorpayOrderId","paymentId","orderId"];
    if (!sheet.getLastRow()) sheet.appendRow(columns);
    const key = "shopify-" + order.orderId;
    const existing = sheet.getRange(1,1,sheet.getLastRow(),1).createTextFinder(key).matchEntireCell(true).findNext();
    if (!existing) {
      order.idempotencyKey = key;
      sheet.appendRow(columns.map(field => {
        const cell = String(order[field] || "").trim();
        return /^[=+@-]/.test(cell) ? "'" + cell : cell;
      }));
      SpreadsheetApp.flush();
    }
    return reply(true);
  } finally { lock.releaseLock(); }
}
