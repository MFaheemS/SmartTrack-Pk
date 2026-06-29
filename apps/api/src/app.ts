import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";

import trackingRoutes from "./routes/tracking";
import shipmentRoutes from "./routes/shipments";
import authRoutes from "./routes/auth";
import notificationRoutes from "./routes/notifications";
import qrRoutes from "./routes/qr";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000", credentials: true }));
app.use(morgan("dev"));
app.use(express.json());

app.use(
  "/api",
  rateLimit({ windowMs: 60_000, max: 60, message: "Too many requests" })
);

app.use("/api/auth", authRoutes);
app.use("/api/track", trackingRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/qr", qrRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

export default app;
