import { Router } from "express";
import { trackParcel } from "../controllers/tracking.controller";

const router = Router();

// GET /api/track/:trackingNumber?courier=leopards
router.get("/:trackingNumber", trackParcel);

export default router;
