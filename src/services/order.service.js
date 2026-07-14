import * as etaService from "./eta.service.js";
import * as orderRepository from "../repositories/order.repository.js";
import db from "../database/db.js";
import { AppError } from "../utils/errors.js";

export function createOrder(orderData) {
  // Verify restaurant exists
  const kitchen = orderRepository.getKitchenByRestaurantId(orderData.restaurantId);

  if (!kitchen) {
    throw new AppError("Restaurant not found.", 404);
  }

  let orderId;

  // Start a database transaction to ensure all order-related operations are atomic.
  try {
    db.exec("BEGIN TRANSACTION;");

    // Calculate the Estimated Time of Arrival (ETA) using the specified scheduling strategy.
    const eta = etaService.calculateETA(orderData, kitchen, orderData.strategy);

    // Prepare the order object for storage.
    const order = {
      restaurantId: orderData.restaurantId, // The ID of the restaurant placing the order.
      status: "WAITING",
      estimatedTime: eta.estimatedTime,
      estimatedReadyAt: eta.estimatedReadyAt,
      createdAt: new Date().toISOString(),
    };

    orderId = orderRepository.createOrder(order);
    // Store the individual items associated with the new order.
    orderRepository.createOrderItems(orderId, orderData.items);

    // Create an initial execution log entry for the new order.
    orderRepository.createExecutionLog({
      orderId,
      // algorithm used for ETA
      algorithm: eta.algorithm,
      estimatedTime: eta.estimatedTime,
      actualTime: null,
      status: "WAITING",
      timestamp: new Date().toISOString(),
    });

    db.exec("COMMIT;");

    // Return the new orderid and ETA details.
    return {
      orderId,
      ...eta,
    };
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

// Retrieves details for a specific order by its ID.

export function getOrder(orderId) {
  // Fetch the main order details from the repository.
  const order = orderRepository.getOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  // Fetch the individual items associated with this order.
  const items = orderRepository.getOrderItems(orderId);

  return {
    ...order,
    items,
    //  how much time is left until the order is ready
    remainingTime: calculateRemainingTime(order.estimatedReadyAt),
  };
}

// Calculates the remaining time in minutes until an order is estimated to be ready.

function calculateRemainingTime(estimatedReadyAt) {
  const now = Date.now();

  const readyAt = new Date(estimatedReadyAt).getTime();

  const remaining = Math.ceil((readyAt - now) / 60000);

  return Math.max(remaining, 0);
}

//Marks an  order as completed.

export function completeOrder(orderId) {
  // get  order details
  const order = orderRepository.getOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  // check if order is already complete
  if (order.status === "COMPLETED") {
    throw new AppError("Order has already been completed.", 400);
  }

  // Record the current time as the completion time
  const completedAt = new Date().toISOString();

  // Calculate the actual time taken to complete the order in minutes.
  const actualTime = Math.ceil(
    (new Date(completedAt).getTime() - new Date(order.createdAt).getTime()) / 60000,
  );

  // Update the order's status and completedAt timestamp in the database.
  orderRepository.completeOrder(orderId, completedAt);

  // Update the execution log with the actual completion time and status.
  orderRepository.updateExecutionLog(orderId, actualTime);

  return {
    message: "Order completed successfully.",
  };
}
