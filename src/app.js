import express from "express";
import orderRoutes from "./routes/order.routes.js";

const app = express();

app.use(express.json());
app.use("/orders", orderRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 MoonWalk Kitchen API is running...",
  });
});

export default app;
