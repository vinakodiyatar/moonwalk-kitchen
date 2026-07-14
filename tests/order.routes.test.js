import request from "supertest";
import app from "../src/app.js";
import { initializeDatabase } from "../src/database/index.js";

beforeEach(() => initializeDatabase());

test("POST /orders creates an order", async () => {
  const res = await request(app)
    .post("/orders")
    .send({ restaurantId: 1, items: [{ dishId: 1, quantity: 1 }] });

  expect(res.status).toBe(201);
  expect(res.body.orderId).toBeDefined();
});

test("POST /orders rejects invalid payload", async () => {
  const res = await request(app).post("/orders").send({ restaurantId: 1, items: [] });
  expect(res.status).toBe(400);
});