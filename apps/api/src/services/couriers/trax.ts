import axios from "axios";
import type { TrackingResponse } from "@smarttrack/shared";
import type { CourierAdapter } from "../courier.service";

export class TraxAdapter implements CourierAdapter {
  name = "trax";

  canHandle(tn: string) {
    return /^TX\d{8,}/i.test(tn);
  }

  async track(trackingNumber: string): Promise<TrackingResponse> {
    const token = process.env.TRAX_API_TOKEN;
    if (!token) return this._mockResponse(trackingNumber);

    const { data } = await axios.get(
      `https://sonic.pk/api/shipment/track?tracking_number=${trackingNumber}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return {
      trackingNumber,
      courier: "trax",
      status: mapStatus(data?.status),
      events: (data?.tracking_events ?? []).map((e: any) => ({
        description: e.message,
        location: e.location ?? "",
        timestamp: e.created_at,
      })),
      estimatedDelivery: null,
    };
  }

  private _mockResponse(trackingNumber: string): TrackingResponse {
    return {
      trackingNumber,
      courier: "trax",
      status: "pending",
      events: [{ description: "Order booked", location: "Karachi", timestamp: new Date().toISOString() }],
      estimatedDelivery: null,
    };
  }
}

function mapStatus(raw: string): TrackingResponse["status"] {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("deliver")) return "delivered";
  if (s.includes("transit") || s.includes("dispatch")) return "in_transit";
  if (s.includes("delay")) return "delayed";
  return "pending";
}
