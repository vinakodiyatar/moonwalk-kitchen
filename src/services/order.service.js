import * as etaService from "./eta.service.js";
import * as orderRepository from "../repositories/order.repository.js";
import db from "../database/db.js";

export function createOrder(orderData) {
  if (!orderData.items || orderData.items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const eta = etaService.calculateETA(orderData);

  const order = {
    restaurantId: orderData.restaurantId,
    status: "WAITING",
    estimatedTime: eta.estimatedTime,
    estimatedReadyAt: eta.estimatedReadyAt,
    createdAt: new Date().toISOString(),
  };

  const orderId = orderRepository.createOrder(order);

  orderRepository.createOrderItems(orderId, orderData.items);
  orderRepository.createExecutionLog({
    orderId,
    algorithm: eta.algorithm,
    estimatedTime: eta.estimatedTime,
    actualTime: null,
    status: "WAITING",
    timestamp: new Date().toISOString(),
  });
  console.table(
    db.prepare("SELECT * FROM ExecutionLogs").all()
);
  return {
    orderId,
    ...eta,
  };
}
export function getOrder(orderId) {

    const order = orderRepository.getOrderById(orderId);

    if (!order) {
        throw new Error("Order not found");
    }

    const items = orderRepository.getOrderItems(orderId);
const remainingTime = calculateRemainingTime(
    order.estimatedReadyAt
);
    return {
        ...order,
        items,
        remainingTime
    };

}
export function calculateRemainingTime(estimatedReadyAt) {

    const now = Date.now();

    const readyAt = new Date(
        estimatedReadyAt
    ).getTime();

    const remaining = Math.ceil(
        (readyAt - now) / 60000
    );

    return Math.max(remaining, 0);

}

export function completeOrder(orderId) {
  const order = orderRepository.getOrderById(orderId);

  if (!order) {
    throw new Error("Order not found");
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
    message: "Order completed successfully."
  };
}