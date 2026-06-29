import cron from "node-cron";
import { prisma } from "../lib/prisma";
import { CourierService } from "../services/courier.service";
import { sendWhatsAppNotification, sendPushNotification } from "../services/notification.service";

const courierService = new CourierService();

export function startPollingJob() {
  // Poll active shipments every 30 minutes
  cron.schedule("*/30 * * * *", async () => {
    console.log("[Polling] Checking shipment statuses...");

    const shipments = await prisma.shipment.findMany({
      where: { status: { notIn: ["delivered", "returned"] } },
      include: { subscriptions: { include: { user: true } } },
    });

    for (const shipment of shipments) {
      try {
        const result = await courierService.track(shipment.trackingNumber, shipment.courier);
        const statusChanged = result.status !== shipment.status;

        await prisma.shipment.update({
          where: { id: shipment.id },
          data: { status: result.status, lastChecked: new Date() },
        });

        if (statusChanged) {
          const message = buildStatusMessage(shipment.trackingNumber, result.status);
          for (const sub of shipment.subscriptions) {
            if (sub.whatsapp) await sendWhatsAppNotification(sub.whatsapp, message);
            if (sub.fcmToken) await sendPushNotification(sub.fcmToken, "SmartTrack Update", message);
          }
        }
      } catch (e: any) {
        console.error(`[Polling] Error for ${shipment.trackingNumber}: ${e.message}`);
      }
    }
  });

  console.log("[Polling] Shipment status polling job started (every 30 min)");
}

function buildStatusMessage(trackingNumber: string, status: string): string {
  const labels: Record<string, string> = {
    in_transit: "is now in transit",
    delivered: "has been delivered!",
    delayed: "is delayed",
    returned: "has been returned to sender",
    out_for_delivery: "is out for delivery",
  };
  return `SmartTrack: Your parcel ${trackingNumber} ${labels[status] ?? `status: ${status}`}.`;
}
