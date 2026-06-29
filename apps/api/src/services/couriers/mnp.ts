import axios from "axios";
import type { TrackingResponse } from "@smarttrack/shared";
import type { CourierAdapter } from "../courier.service";

export class MnPAdapter implements CourierAdapter {
  name = "mnp";

  canHandle(tn: string) {
    return /^MP\d{8,}/i.test(tn) || /^M&P/i.test(tn);
  }

  async track(trackingNumber: string): Promise<TrackingResponse> {
    const apiKey = process.env.MNP_API_KEY;
    if (!apiKey) return this._mockResponse(trackingNumber);

    const { data } = await axios.post(
      "https://mpkglobal.com/api/tracking",
      { tracking_number: trackingNumber },
      { headers: { "x-api-key": apiKey } }
    );

    return {
      trackingNumber,
      courier: "mnp",
      status: mapStatus(data?.status),
      events: (data?.events ?? []).map((e: any) => ({
        description: e.description,
        location: e.location ?? "",
        timestamp: e.date,
      })),
      estimatedDelivery: null,
    };
  }

  private _mockResponse(trackingNumber: string): TrackingResponse {
    return {
      trackingNumber,
      courier: "mnp",
      status: "in_transit",
      events: [{ description: "Dispatched", location: "Lahore", timestamp: new Date().toISOString() }],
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
