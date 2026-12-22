import type { TrackingScan } from "@/lib/delhivery/track";

export const milestones = ["Order received", "Order packed", "Dispatched", "In transit", "Out for delivery", "Delivered"];

export function milestoneIndex(status: string): number {
  const value = status.toLowerCase().replaceAll("_", " ").trim();
  if (/return|\brto\b|\brts\b|cancel|hold|fail|exception|lost|undelivered|not delivered|attempt/.test(value)) return -1;
  if (/\bdelivered\b/.test(value)) return 5;
  if (/out for delivery|^ofd$/.test(value)) return 4;
  if (/transit|received.*hub|recd at fwd hub/.test(value)) return 3;
  if (/dispatch|picked|\bshipped\b/.test(value)) return 2;
  if (/\bpacked\b|packing complete/.test(value)) return 1;
  if (/^new$|order received|order placed|manifest|booked|label created/.test(value)) return 0;
  return -1;
}

export function buildMilestones(shipment: {
  status?: string;
  statusCode?: string;
  statusDateTime?: string;
  orderReceivedAt?: string;
  pickedUpAt?: string;
  scans: TrackingScan[];
}) {
  const current = Math.max(milestoneIndex(shipment.statusCode ?? ""), milestoneIndex(shipment.status ?? ""));
  const scans = new Map<number, TrackingScan>();
  // The tracking API returns newest first. The oldest scan for a milestone marks when it was reached.
  for (const scan of shipment.scans) {
    const index = Math.max(milestoneIndex(scan.statusCode ?? ""), milestoneIndex(scan.status));
    if (index >= 0) scans.set(index, scan);
  }
  return milestones.map((label, index) => {
    const scan = index === 0 && shipment.orderReceivedAt ? undefined : scans.get(index);
    const pickup = shipment.pickedUpAt;
    const inferredPacking = index === 1 && !scan && Boolean(pickup);
    const date = (index === 0 && shipment.orderReceivedAt) || (index === 2 && pickup) ||
      scan?.dateTime || (current === index ? shipment.statusDateTime : "") || "";
    const pickupLocation = index === 2 && pickup ? shipment.scans.find(s => s.dateTime === pickup)?.location : undefined;
    const reached = Boolean(inferredPacking || scan || date || current === index);
    return { label, date, inferredPacking, location: pickupLocation || scan?.location, current: current === index, reached,
      unrecorded: !reached && (current > index || [...scans.keys()].some((scanned) => scanned > index)) };
  });
}

export function trackingEnded(status: string): boolean {
  return milestoneIndex(status) === 5 || /cancel|returned to (?:origin|seller)|^(?:rto_d|rts_d)$/i.test(status);
}
