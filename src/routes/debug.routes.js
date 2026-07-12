// src/routes/debug.routes.js

import express from "express";
import db from "../database/db.js";

const router = express.Router();

router.get("/orders", (req, res) => {
  const orders = db.prepare("SELECT * FROM Orders").all();
  res.json(orders);
});

router.get("/logs", (req, res) => {
  const logs = db.prepare("SELECT * FROM ExecutionLogs").all();
  res.json(logs);
});

export default router;