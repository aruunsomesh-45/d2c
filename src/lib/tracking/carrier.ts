import "server-only";
import { trackShipment, type TrackingResult } from "@/lib/delhivery/track";
import { isShadowfaxAwb, trackShadowfaxShipment } from "@/lib/shadowfax/track";

export function trackCarrierShipment(awb: string, company = ""): Promise<TrackingResult & {
  company?: string;
  estimatedDelivery?: string;
  orderReceivedAt?: string;
}> {
  if (/shadow\s*fax/i.test(company) || (!/delhivery/i.test(company) && isShadowfaxAwb(awb))) {
    return trackShadowfaxShipment(awb);
  }
  return trackShipment(awb);
}

