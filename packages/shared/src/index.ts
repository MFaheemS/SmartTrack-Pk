export interface TrackingEvent {
  description: string;
  location: string;
  timestamp: string;
}

export type ShipmentStatus =
  | "pending"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "delayed"
  | "returned"
  | "cancelled";

export interface TrackingResponse {
  trackingNumber: string;
  courier: string;
  status: ShipmentStatus;
  events: TrackingEvent[];
  estimatedDelivery: string | null;
}

export const SUPPORTED_COURIERS = [
  "leopards",
  "tcs",
  "trax",
  "mnp",
  "callcourier",
  "dhl",
  "fedex",
] as const;

export type CourierSlug = (typeof SUPPORTED_COURIERS)[number];
