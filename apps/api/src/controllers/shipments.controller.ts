import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function listShipments(req: Request, res: Response) {
  const userId = (req as any).userId as string;
  const shipments = await prisma.userShipment.findMany({
    where: { userId },
    include: { shipment: true },
    orderBy: { createdAt: "desc" },
  });
  return res.json(shipments.map((s) => s.shipment));
}

export async function saveShipment(req: Request, res: Response) {
  const userId = (req as any).userId as string;
  const { trackingNumber, courier } = req.body;

  const shipment = await prisma.shipment.upsert({
    where: { trackingNumber },
    update: {},
    create: { trackingNumber, courier, status: "pending", lastChecked: new Date() },
  });

  await prisma.userShipment.upsert({
    where: { userId_shipmentId: { userId, shipmentId: shipment.id } },
    update: {},
    create: { userId, shipmentId: shipment.id },
  });

  return res.status(201).json(shipment);
}

export async function deleteShipment(req: Request, res: Response) {
  const userId = (req as any).userId as string;
  const shipmentId = req.params.id;

  await prisma.userShipment.deleteMany({ where: { userId, shipmentId } });
  return res.json({ success: true });
}
