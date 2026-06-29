import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function subscribe(req: Request, res: Response) {
  const userId = (req as any).userId as string;
  const { trackingNumber, whatsapp, fcmToken } = req.body;

  const shipment = await prisma.shipment.findUnique({ where: { trackingNumber } });
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });

  await prisma.notificationSubscription.upsert({
    where: { userId_shipmentId: { userId, shipmentId: shipment.id } },
    update: { whatsapp, fcmToken },
    create: { userId, shipmentId: shipment.id, whatsapp, fcmToken },
  });

  return res.json({ success: true });
}

export async function unsubscribe(req: Request, res: Response) {
  const userId = (req as any).userId as string;
  const { trackingNumber } = req.body;

  const shipment = await prisma.shipment.findUnique({ where: { trackingNumber } });
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });

  await prisma.notificationSubscription.deleteMany({
    where: { userId, shipmentId: shipment.id },
  });

  return res.json({ success: true });
}
