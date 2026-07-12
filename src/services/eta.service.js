import * as orderRepository from "../repositories/order.repository.js";
import { AppError } from "../utils/errors.js";
/**
 * Calculate total preparation time for an order.
 * Fetches all necessary dish details in a single call for efficiency.
 */
function calculateOrderPreparationTime(items) {
  let totalTime = 0;

  // Collect all unique dish IDs to fetch them efficiently
  const dishIds = [...new Set(items.map((item) => item.dishId))];
  const dishes = orderRepository.getDishesByIds(dishIds); // New repository method

  // Map dishes by ID for quick lookup
  const dishMap = new Map(dishes.map((dish) => [dish.id, dish]));

  for (const item of items) {
    const dish = dishMap.get(item.dishId);
    if (!dish) {
      throw new AppError(`Dish with ID ${item.dishId} not found.`, 404);
    }
    totalTime += dish.preparationTime * item.quantity;
  }

  return totalTime;
}

/**
 * Assign an order to the chef that becomes available first.
 * Returns the chef's new available time.
 */
function assignOrderToChef(chefs, orderTime) {
  let selectedChef = chefs[0];

  for (const chef of chefs) {
    if (chef.availableAt < selectedChef.availableAt) {
      selectedChef = chef;
    }
  }

  selectedChef.availableAt += orderTime;

  return selectedChef.availableAt;
}

/**
 * Main ETA calculation
 */
export function calculateETA(orderData) {
  // Get kitchen details
  const kitchen = orderRepository.getKitchenByRestaurantId(
    orderData.restaurantId,
  );
  if (!kitchen) {
    throw new AppError(
      `Kitchen not found for restaurant ${orderData.restaurantId}.`,
      404,
    );
  }

  // Get all waiting orders
  const waitingOrders = orderRepository.getWaitingOrders(
    orderData.restaurantId,
  );

  // Create chef pool
  const chefs = [];

  for (let i = 0; i < kitchen.chefCount; i++) {
    chefs.push({
      id: i + 1,
      availableAt: 0,
    });
  }

  // Process existing waiting orders
  for (const order of waitingOrders) {
    const items = orderRepository.getOrderItems(order.id);

    const orderTime = calculateOrderPreparationTime(items);

    assignOrderToChef(chefs, orderTime);
  }

  // Calculate new order time
  const currentOrderTime = calculateOrderPreparationTime(orderData.items);

  // Assign new order
  const estimatedTime = assignOrderToChef(chefs, currentOrderTime);

  return {
    estimatedTime,
    estimatedReadyAt: new Date(
      Date.now() + estimatedTime * 60 * 1000,
    ).toISOString(),
    algorithm: "FIFO_CHEF_QUEUE",
  };
}
