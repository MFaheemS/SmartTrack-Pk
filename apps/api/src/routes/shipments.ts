import { Router } from "express";
import { listShipments, saveShipment, deleteShipment } from "../controllers/shipments.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", listShipments);
router.post("/", saveShipment);
router.delete("/:id", deleteShipment);

export default router;
