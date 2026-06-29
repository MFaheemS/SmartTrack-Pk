import { Router } from "express";
import { generateQr } from "../controllers/qr.controller";

const router = Router();

// GET /api/qr/:trackingNumber
router.get("/:trackingNumber", generateQr);

export default router;
