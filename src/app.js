import express from "express";
import orderRoutes from "./routes/order.routes.js";
import debugRoute from "./routes/debug.routes.js";

import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(express.json());
app.use("/orders", orderRoutes);
app.use("/debug", debugRoute);
// Global Error Handler
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MoonWalk Kitchen API is running...",
  });
});
app.use(errorHandler);

export default app;
