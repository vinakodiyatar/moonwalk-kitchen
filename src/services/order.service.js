import * as etaService from "./eta.service.js";
import * as orderRepository from "../repositories/order.repository.js";
import db from "../database/db.js";
import { AppError } from "../utils/errors.js";

export function createOrder(orderData) {
  // Validate restaurantId
  if (!orderData.restaurantId) {
    throw new AppError("Restaurant ID is required.", 400);
  }

  // Validate items
  if (!orderData.items || orderData.items.length === 0) {
    throw new AppError("Order must contain at least one item.", 400);
  }

  // Verify restaurant exists
  const kitchen = orderRepository.getKitchenByRestaurantId(
    orderData.restaurantId
  );

  if (!kitchen) {
    throw new AppError("Restaurant not found.", 404);
  }

  let orderId;

  try {
    db.exec("BEGIN TRANSACTION;");

    const eta = etaService.calculateETA(orderData);

    const order = {
      restaurantId: orderData.restaurantId,
      status: "WAITING",
      estimatedTime: eta.estimatedTime,
      estimatedReadyAt: eta.estimatedReadyAt,
      createdAt: new Date().toISOString(),
    };

    orderId = orderRepository.createOrder(order);

    orderRepository.createOrderItems(
      orderId,
      orderData.items
    );

    orderRepository.createExecutionLog({
      orderId,
      algorithm: eta.algorithm,
      estimatedTime: eta.estimatedTime,
      actualTime: null,
      status: "WAITING",
      timestamp: new Date().toISOString(),
    });

    db.exec("COMMIT;");

    return {
      orderId,
      ...eta,
    };
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

export function getOrder(orderId) {
  const order = orderRepository.getOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  const items = orderRepository.getOrderItems(orderId);

  return {
    ...order,
    items,
    remainingTime: calculateRemainingTime(
      order.estimatedReadyAt
    ),
  };
}

function calculateRemainingTime(estimatedReadyAt) {
  const now = Date.now();

  const readyAt = new Date(estimatedReadyAt).getTime();

  const remaining = Math.ceil(
    (readyAt - now) / 60000
  );

  return Math.max(remaining, 0);
}

export function completeOrder(orderId) {
  const order = orderRepository.getOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  if (order.status === "COMPLETED") {
    throw new AppError(
      "Order has already been completed.",
      400
    );
  }

  const completedAt = new Date().toISOString();

  const actualTime = Math.ceil(
    (
      new Date(completedAt).getTime() -
      new Date(order.createdAt).getTime()
    ) / 60000
  );

  orderRepository.completeOrder(
    orderId,
    completedAt
  );

  orderRepository.updateExecutionLog(
    orderId,
    actualTime
  );

  return {
    message: "Order completed successfully.",
  };
}