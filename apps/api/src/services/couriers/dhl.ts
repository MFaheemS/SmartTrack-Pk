import axios from "axios";
import type { TrackingResponse } from "@smarttrack/shared";
import type { CourierAdapter } from "../courier.service";

export class DHLAdapter implements CourierAdapter {
  name = "dhl";

  canHandle(tn: string) {
    return /^\d{10}$/.test(tn) || /^JD\d{18}/.test(tn);
  }

  async track(trackingNumber: string): Promise<TrackingResponse> {
    const apiKey = process.env.DHL_API_KEY;
    if (!apiKey) return this._mockResponse(trackingNumber);

    const { data } = await axios.get(
      `https://api-eu.dhl.com/track/shipments?trackingNumber=${trackingNumber}`,
      { headers: { "DHL-API-Key": apiKey } }
    );

    const shipment = data?.shipments?.[0];
    if (!shipment) throw new Error("DHL: shipment not found");

    return {
      trackingNumber,
      courier: "dhl",
      status: mapStatus(shipment.status?.status),
      events: (shipment.events ?? []).map((e: any) => ({
        description: e.description,
        location: e.location?.address?.addressLocality ?? "",
        timestamp: e.timestamp,
      })),
      estimatedDelivery: shipment.estimatedTimeOfDelivery ?? null,
    };
  }

  private _mockResponse(trackingNumber: string): TrackingResponse {
    return {
      trackingNumber,
      courier: "dhl",
      status: "in_transit",
      events: [{ description: "Shipment picked up", location: "Dubai", timestamp: new Date().toISOString() }],
      estimatedDelivery: null,
    };
  }
}

function mapStatus(raw: string): TrackingResponse["status"] {
  const s = (raw ?? "").toLowerCase();
  if (s === "delivered") return "delivered";
  if (s === "in-transit" || s === "transit") return "in_transit";
  if (s === "delay") return "delayed";
  return "pending";
}
