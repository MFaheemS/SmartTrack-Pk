import type { Request, Response } from "express";
import { CourierService } from "../services/courier.service";
import { prisma } from "../lib/prisma";

const courierService = new CourierService();

export async function trackParcel(req: Request, res: Response) {
  const { trackingNumber } = req.params;
  const courier = (req.query.courier as string) ?? "auto";

  try {
    const result = await courierService.track(trackingNumber, courier);

    // Persist the latest status for subscribed shipments
    await prisma.shipment.upsert({
      where: { trackingNumber },
      update: { status: result.status, lastChecked: new Date() },
      create: {
        trackingNumber,
        courier: result.courier,
        status: result.status,
        lastChecked: new Date(),
      },
    });

    return res.json(result);
  } catch (err: any) {
    return res.status(502).json({ error: err.message ?? "Tracking failed" });
  }
}
