import { Router } from "express";
import { createOrder, getOrder, completeOrder } from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createOrderSchema, orderIdParamSchema } from "../validations/order.validation.js";

const router = Router();

router.post("/", validate(createOrderSchema), createOrder);
router.get("/:id", validate(orderIdParamSchema, "params"), getOrder);

router.patch("/:id/complete", validate(orderIdParamSchema, "params"), completeOrder);
export default router;
