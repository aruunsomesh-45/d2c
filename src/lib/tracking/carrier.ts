import "server-only";
import { DelhiveryError, isValidAwb, trackShipment, type TrackingResult } from "@/lib/delhivery/track";

export async function trackCarrierShipment(awb: string, company = ""): Promise<TrackingResult & {
  company?: string;
  estimatedDelivery?: string;
  orderReceivedAt?: string;
}> {
  if (!isValidAwb(awb) || (company && !/^delhivery\b/i.test(company))) {
    throw new DelhiveryError("Unsupported courier or waybill", false);
  }
  return { ...await trackShipment(awb), company: "Delhivery" };
}

