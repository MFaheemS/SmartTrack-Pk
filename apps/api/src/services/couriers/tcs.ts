import axios from "axios";
import type { TrackingResponse } from "@smarttrack/shared";
import type { CourierAdapter } from "../courier.service";

export class TCSAdapter implements CourierAdapter {
  name = "tcs";

  canHandle(tn: string) {
    return /^[A-Z0-9]{8,14}$/i.test(tn);
  }

  async track(trackingNumber: string): Promise<TrackingResponse> {
    const apiKey = process.env.TCS_API_KEY;

    if (!apiKey) {
      return this._mockResponse(trackingNumber);
    }

    const { data } = await axios.get(
      `https://api.tcscourier.com/production/v1/cod/shipment/details/${trackingNumber}`,
      { headers: { "X-IBM-Client-Id": apiKey } }
    );

    return {
      trackingNumber,
      courier: "tcs",
      status: mapTCSStatus(data?.ShipmentStatus),
      events: (data?.ShipmentActivities ?? []).map((e: any) => ({
        description: e.Activity,
        location: e.Location,
        timestamp: e.ActivityDateTime,
      })),
      estimatedDelivery: data?.EstimatedDelivery ?? null,
    };
  }

  private _mockResponse(trackingNumber: string): TrackingResponse {
    return {
      trackingNumber,
      courier: "tcs",
      status: "in_transit",
      events: [
        { description: "Booked", location: "Islamabad", timestamp: new Date().toISOString() },
      ],
      estimatedDelivery: null,
    };
  }
}

function mapTCSStatus(raw: string): TrackingResponse["status"] {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("deliver")) return "delivered";
  if (s.includes("transit") || s.includes("dispatch")) return "in_transit";
  if (s.includes("delay")) return "delayed";
  return "pending";
}
