import { Router } from "express";
import {
  createOrder,
  getOrder,
  completeOrder,
} from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createOrderSchema } from "../validations/order.validation.js";

const router = Router();

router.post("/", validate(createOrderSchema), createOrder);
router.get("/:id", getOrder);
router.patch("/:id/complete", completeOrder);
export default router;
