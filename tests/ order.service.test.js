import * as orderService from "../src/services/order.service.js";
import { initializeDatabase } from "../src/database/index.js";

beforeEach(() => {
  // Recreate schema and seed data before each test
  initializeDatabase();
});

describe("Order Service", () => {
  test("should create a new order", () => {
    const order = orderService.createOrder({
      restaurantId: 1,
      items: [
        {
          dishId: 1,
          quantity: 2,
        },
      ],
    });

    expect(order.orderId).toBeDefined();
    expect(order.estimatedTime).toBeGreaterThan(0);
    expect(order.algorithm).toBe("FIFO_CHEF_QUEUE");
  });
  test("should return an order", () => {
    const created = orderService.createOrder({
      restaurantId: 1,
      items: [
        {
          dishId: 1,
          quantity: 2,
        },
      ],
    });

    const order = orderService.getOrder(created.orderId);

    expect(order.id).toBe(created.orderId);
    expect(order.status).toBe("WAITING");
    expect(order.items.length).toBe(1);
  });
  test("should complete an order", () => {
    const created = orderService.createOrder({
      restaurantId: 1,
      items: [
        {
          dishId: 1,
          quantity: 2,
        },
      ],
    });

    orderService.completeOrder(created.orderId);

    const order = orderService.getOrder(created.orderId);

    expect(order.status).toBe("COMPLETED");
  });
  test("should calculate ETA considering backlog", () => {
    orderService.createOrder({
      restaurantId: 1,
      items: [
        {
          dishId: 1,
          quantity: 2,
        },
      ],
    });

    const secondOrder = orderService.createOrder({
      restaurantId: 1,
      items: [
        {
          dishId: 2,
          quantity: 1,
        },
      ],
    });

    expect(secondOrder.estimatedTime).toBeGreaterThan(0);
  });
  test("should throw error for invalid order", () => {
    expect(() => {
      orderService.createOrder({
        restaurantId: 1,
        items: [],
      });
    }).toThrow();
  });
});
