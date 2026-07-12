// src/routes/debug.routes.js

import express from "express";
import {
  getOrders,
  getLogs,
  getDishes,
  getRestaurants,
  getKitchens,
} from "../controllers/debug.controller.js";

const router = express.Router();

router.get("/orders", getOrders);
router.get("/logs", getLogs);
router.get("/dishes", getDishes);
router.get("/restaurants", getRestaurants);
router.get("/kitchens", getKitchens);

export default router;
