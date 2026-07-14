import * as orderService from "../src/services/order.service.js";
import { initializeDatabase } from "../src/database/index.js";
import db from "../src/database/db.js"; // Direct DB access for tests

beforeEach(() => {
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
    expect(order.algorithm).toBe("FIFO_RESOURCE_QUEUE");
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
    expect(order.items.length).toBe(1); // Check item count
    expect(order.remainingTime).toBeDefined();
    if (order.status === "WAITING") {
      expect(order.remainingTime).toBeGreaterThanOrEqual(0);
    }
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

  test("should create a new order with SHORTEST_JOB_NEXT strategy", () => {
    const order = orderService.createOrder({
      restaurantId: 1,
      items: [
        {
          dishId: 1, // Pizza, prepTime: 15
          quantity: 1,
        },
      ],
      strategy: "SHORTEST_JOB_NEXT",
    });

    expect(order.orderId).toBeDefined();
    expect(order.estimatedTime).toBeGreaterThan(0);
    expect(order.algorithm).toBe("SHORTEST_JOB_NEXT");
  });

  test("should calculate ETA differently for SHORTEST_JOB_NEXT vs FIFO_RESOURCE_QUEUE", () => {
    // Create a long order first
    orderService.createOrder({
      restaurantId: 1,
      items: [{ dishId: 3, quantity: 1 }], // Pasta, prepTime: 20 (chef)
      strategy: "FIFO_RESOURCE_QUEUE",
    });
    // Create a short order with FIFO (will wait for the long order)
    const fifoShortOrder = orderService.createOrder({
      restaurantId: 1,
      items: [{ dishId: 5, quantity: 1 }], // Salad, prepTime: 5 (chef)
      strategy: "FIFO_RESOURCE_QUEUE",
    });
    // Create a short order with SJN (might be processed before the long order if resources allow)
    const sjnShortOrder = orderService.createOrder({
      restaurantId: 1,
      items: [{ dishId: 5, quantity: 1 }], // Salad, prepTime: 5 (chef)
      strategy: "SHORTEST_JOB_NEXT",
    });
    // SJN should be faster or equal if resources allow
    expect(sjnShortOrder.estimatedTime).toBeLessThanOrEqual(fifoShortOrder.estimatedTime);
  });

  test("should throw error for invalid dishId in order", () => {
    expect(() => {
      orderService.createOrder({
        restaurantId: 1,
        items: [{ dishId: 999, quantity: 1 }], // Non-existent dish
      });
    }).toThrow("Dish with ID 999 not found.");
  });

  test("should throw error if restaurant not found", () => {
    expect(() => {
      orderService.createOrder({
        restaurantId: 999, // restaurantId 999 does not exist
        items: [{ dishId: 1, quantity: 1 }],
      });
    }).toThrow("Restaurant not found.");
  });

  test("should throw error if required resource (chef) count is zero", () => {
    // Create restaurant with 0 chefs
    db.prepare("INSERT INTO Restaurant (id, name) VALUES (?, ?)").run(2, "ZeroChefRestaurant");
    db.prepare("INSERT INTO Kitchen (restaurantId, chefCount, ovenCount, grillCount) VALUES (?, ?, ?, ?)").run(2, 0, 1, 1);
    // Add chef-dependent dish
    db.prepare("INSERT INTO Dish (id, restaurantId, name, preparationTime, requiredResources) VALUES (?, ?, ?, ?, JSON(?))").run(10, 2, "Chef-Dependent Dish", 10, JSON.stringify(["chef"]));

    expect(() => {
      orderService.createOrder({
        restaurantId: 2,
        items: [{ dishId: 10, quantity: 1 }],
      });
    }).toThrow("Required resource 'chef' not available in kitchen.");
  });

  test("should handle orders for multiple restaurants independently", () => {
    // Setup second restaurant
    db.prepare("INSERT INTO Restaurant (id, name) VALUES (?, ?)").run(2, "Another Restaurant");
    db.prepare("INSERT INTO Kitchen (restaurantId, chefCount, ovenCount, grillCount) VALUES (?, ?, ?, ?)").run(2, 1, 1, 1);
    db.prepare("INSERT INTO Dish (id, restaurantId, name, preparationTime, requiredResources) VALUES (?, ?, ?, ?, JSON(?))").run(100, 2, "Burger", 10, JSON.stringify(["chef", "grill"]));
    db.prepare("INSERT INTO Dish (id, restaurantId, name, preparationTime, requiredResources) VALUES (?, ?, ?, ?, JSON(?))").run(101, 2, "Fries", 5, JSON.stringify(["oven"]));

    // Order for restaurant 1
    const order1 = orderService.createOrder({
      restaurantId: 1,
      items: [{ dishId: 1, quantity: 1 }], // Pizza, 15 min chef + oven
    });
    // Order for restaurant 2
    const order2 = orderService.createOrder({
      restaurantId: 2,
      items: [{ dishId: 100, quantity: 1 }], // Burger, 10 min chef
    });
    // Another order for restaurant 1
    const order3 = orderService.createOrder({
      restaurantId: 1,
      items: [{ dishId: 5, quantity: 1 }], // Salad, 5 min chef
    });
    // Another order for restaurant 2
    const order4 = orderService.createOrder({
      restaurantId: 2,
      items: [{ dishId: 101, quantity: 1 }], // Fries, 5 min oven
    });

    // Assert that ETAs are calculated independently.
    // For restaurant 1, order3's estimated time should be greater than order1's (due to backlog).
    expect(order3.estimatedTime).toBeGreaterThan(order1.estimatedTime);
    // For restaurant 2, order4's estimated time should be greater than order2's (due to backlog).
    expect(order4.estimatedTime).toBeGreaterThan(order2.estimatedTime); // ETAs for different restaurants are independent
    expect(order3.estimatedTime).not.toBe(order2.estimatedTime);
  });

  test("should throw error when trying to complete an already completed order", () => {
    const created = orderService.createOrder({
      restaurantId: 1,
      items: [{ dishId: 1, quantity: 1 }],
    });
    orderService.completeOrder(created.orderId); // First successful completion
    // Attempt to complete the same order again
    expect(() => {
      orderService.completeOrder(created.orderId);
    }).toThrow("Order has already been completed.");
  });
});
