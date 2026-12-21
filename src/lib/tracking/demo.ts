import "server-only";

export const DEMO_AWB = "JMDEMO1042";

export const demoMapPoint = { name: "Chennai hub (demo)", lat: 13.0827, lon: 80.2707 };

export function demoShipment(now = Date.now(), awb = DEMO_AWB) {
  const hoursAgo = (hours: number) => new Date(now - hours * 60 * 60 * 1000).toISOString();
  const statusDateTime = hoursAgo(1);
  return {
    found: true,
    awb,
    company: "Delhivery",
    demoOrder: "JM-DEMO-" + awb.slice(6),
    status: "Out for delivery",
    statusCode: "ofd",
    statusDateTime,
    location: demoMapPoint.name,
    orderReceivedAt: hoursAgo(48),
    estimatedDelivery: hoursAgo(-4),
    scans: [
      { status: "Out for delivery", location: demoMapPoint.name, dateTime: statusDateTime, instructions: "" },
      { status: "In transit", location: demoMapPoint.name, dateTime: hoursAgo(8), instructions: "" },
      { status: "Dispatched", location: "Bengaluru hub (demo)", dateTime: hoursAgo(26), instructions: "" },
      { status: "Order packed", location: "Bengaluru studio (demo)", dateTime: hoursAgo(30), instructions: "" },
      { status: "Order received", location: "", dateTime: hoursAgo(48), instructions: "" },
    ],
  };
}
