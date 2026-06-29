import { Router } from "express";
import { subscribe, unsubscribe } from "../controllers/notifications.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/subscribe", authenticate, subscribe);
router.post("/unsubscribe", authenticate, unsubscribe);

export default router;
