import type { Request, Response } from "express";
import QRCode from "qrcode";

export async function generateQr(req: Request, res: Response) {
  const { trackingNumber } = req.params;
  const courier = req.query.courier as string | undefined;
  const url = `${process.env.APP_URL ?? "http://localhost:3000"}/track/${trackingNumber}${
    courier ? `?courier=${courier}` : ""
  }`;

  const svg = await QRCode.toString(url, { type: "svg" });
  res.setHeader("Content-Type", "image/svg+xml");
  return res.send(svg);
}
