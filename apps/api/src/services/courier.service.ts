import type { TrackingResponse } from "@smarttrack/shared";
import { LeopardsAdapter } from "./couriers/leopards";
import { TCSAdapter } from "./couriers/tcs";
import { TraxAdapter } from "./couriers/trax";
import { MnPAdapter } from "./couriers/mnp";
import { CallCourierAdapter } from "./couriers/callcourier";
import { DHLAdapter } from "./couriers/dhl";

export interface CourierAdapter {
  name: string;
  canHandle(trackingNumber: string): boolean;
  track(trackingNumber: string): Promise<TrackingResponse>;
}

const ADAPTERS: CourierAdapter[] = [
  new LeopardsAdapter(),
  new TCSAdapter(),
  new TraxAdapter(),
  new MnPAdapter(),
  new CallCourierAdapter(),
  new DHLAdapter(),
];

export class CourierService {
  async track(trackingNumber: string, courier: string): Promise<TrackingResponse> {
    if (courier !== "auto") {
      const adapter = ADAPTERS.find((a) => a.name === courier);
      if (!adapter) throw new Error(`Courier '${courier}' not supported`);
      return adapter.track(trackingNumber);
    }

    // Auto-detect: try each adapter that claims to handle the number
    const candidates = ADAPTERS.filter((a) => a.canHandle(trackingNumber));
    const errors: string[] = [];

    for (const adapter of candidates) {
      try {
        return await adapter.track(trackingNumber);
      } catch (e: any) {
        errors.push(`${adapter.name}: ${e.message}`);
      }
    }

    throw new Error(`Could not track ${trackingNumber}. Errors: ${errors.join("; ")}`);
  }
}
