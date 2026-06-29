import axios from "axios";
import type { TrackingResponse } from "@smarttrack/shared";
import type { CourierAdapter } from "../courier.service";

export class LeopardsAdapter implements CourierAdapter {
  name = "leopards";

  canHandle(tn: string) {
    return /^LP\d{8,}PK$/i.test(tn) || /^\d{9,12}$/.test(tn);
  }

  async track(trackingNumber: string): Promise<TrackingResponse> {
    const apiKey = process.env.LEOPARDS_API_KEY;
    const apiPassword = process.env.LEOPARDS_API_PASSWORD;

    if (!apiKey || !apiPassword) {
      return this._mockResponse(trackingNumber);
    }

    const { data } = await axios.get("https://oms.leopardscourier.com/api/trackBookedPacket/", {
      params: {
        api_key: apiKey,
        api_password: apiPassword,
        track_numbers: trackingNumber,
      },
    });

    const packet = data?.packet_list?.[0];
    if (!packet) throw new Error("Tracking number not found at Leopards");

    return {
      trackingNumber,
      courier: "leopards",
      status: mapLeopardsStatus(packet.booked_packet_status),
      events: (packet.activity_log ?? []).map((e: any) => ({
        description: e.cn_event_detail,
        location: e.cn_location,
        timestamp: e.cn_event_time,
      })),
      estimatedDelivery: packet.expected_delivery_date ?? null,
    };
  }

  private _mockResponse(trackingNumber: string): TrackingResponse {
    return {
      trackingNumber,
      courier: "leopards",
      status: "in_transit",
      events: [
        { description: "Parcel picked up", location: "Lahore Hub", timestamp: new Date().toISOString() },
        { description: "In transit to Karachi", location: "Lahore → Karachi", timestamp: new Date().toISOString() },
      ],
      estimatedDelivery: null,
    };
  }
}

function mapLeopardsStatus(raw: string): TrackingResponse["status"] {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("deliver")) return "delivered";
  if (s.includes("transit") || s.includes("dispatch")) return "in_transit";
  if (s.includes("delay")) return "delayed";
  if (s.includes("return")) return "returned";
  return "pending";
}
