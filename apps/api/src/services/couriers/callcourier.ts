import axios from "axios";
import type { TrackingResponse } from "@smarttrack/shared";
import type { CourierAdapter } from "../courier.service";

export class CallCourierAdapter implements CourierAdapter {
  name = "callcourier";

  canHandle(tn: string) {
    return /^CC\d{6,}/i.test(tn);
  }

  async track(trackingNumber: string): Promise<TrackingResponse> {
    const apiKey = process.env.CALLCOURIER_API_KEY;
    if (!apiKey) return this._mockResponse(trackingNumber);

    const { data } = await axios.get(
      `https://callcourier.com.pk/api/track/${trackingNumber}`,
      { headers: { Authorization: `Bearer ${apiKey}` } }
    );

    return {
      trackingNumber,
      courier: "callcourier",
      status: mapStatus(data?.status),
      events: (data?.history ?? []).map((e: any) => ({
        description: e.remarks,
        location: e.city ?? "",
        timestamp: e.date,
      })),
      estimatedDelivery: null,
    };
  }

  private _mockResponse(trackingNumber: string): TrackingResponse {
    return {
      trackingNumber,
      courier: "callcourier",
      status: "pending",
      events: [{ description: "Booking confirmed", location: "Rawalpindi", timestamp: new Date().toISOString() }],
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
