// Deploy as a separate Apps Script web app. Script properties: SHEET_ID and ORDERS_SECRET.
function doPost(e) {
  const reply = ok => ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
  const props = PropertiesService.getScriptProperties();
  const order = JSON.parse(e.postData.contents);
  if (!order.secret || order.secret !== props.getProperty("ORDERS_SECRET")) return reply(false);
  const trial = order.source === "instagram-generated";
  if (trial ? !/^des_[a-f0-9]{32}$/.test(order.designId)
            : order.source !== "paid-order" || !/^\d+$/.test(order.orderId)) return reply(false);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const file = SpreadsheetApp.openById(props.getProperty("SHEET_ID"));
    const name = trial ? "Instagram Mirrors" : "Paid Orders";
    const sheet = file.getSheetByName(name) || file.insertSheet(name);
    const columns = trial ? ["idempotencyKey","timestamp","designId","instagramHandle","instagramUrl","followUp","status","orderNumber"]
      : ["idempotencyKey","orderNumber","timestamp","name","email","phone","city","state",
      "pincode","currency","amount","discount","items","razorpayOrderId","paymentId","orderId",
      "status","designId","instagramHandle","instagramUrl"];
    if (!sheet.getLastRow()) sheet.appendRow(columns);
    else if (!trial && sheet.getLastColumn() === 16) sheet.getRange(1,17,1,4).setValues([columns.slice(16)]);
    const key = trial ? "generated-" + order.designId : "shopify-" + order.orderId;
    order.status = trial ? "generated" : "paid";
    if (trial) {
      order.orderNumber = "";
      if (order.followUp !== true && order.generated !== true) order.instagramHandle = order.instagramUrl = "";
      order.followUp = order.followUp === true ? "Yes" : "No";
    }
    const existing = sheet.getRange(1,1,sheet.getLastRow(),1).createTextFinder(key).matchEntireCell(true).findNext();
    if (!existing) {
      order.idempotencyKey = key;
      sheet.appendRow(columns.map(field => {
        const cell = String(order[field] || "").trim();
        return /^[=+@-]/.test(cell) ? "'" + cell : cell;
      }));
    }
    if (!trial && order.designId) {
      const trials = file.getSheetByName("Instagram Mirrors");
      if (trials && trials.getLastRow() > 1) {
        for (const id of order.designId.split(/,\s*/)) {
          const match = trials.getRange(2,1,trials.getLastRow()-1,1)
            .createTextFinder("generated-"+id).matchEntireCell(true).findNext();
          if (match) trials.getRange(match.getRow(),7,1,2).setValues([["paid","'"+order.orderNumber]]);
        }
      }
    }
    SpreadsheetApp.flush();
    return reply(true);
  } finally { lock.releaseLock(); }
}
