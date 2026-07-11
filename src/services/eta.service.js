import * as orderRepository from "../repositories/order.repository.js";

/**
 * Calculate total preparation time for an order
 */
function calculateOrderPreparationTime(items) {
  let totalTime = 0;

  for (const item of items) {
    const dish = orderRepository.getDishById(item.dishId);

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
    orderData.restaurantId
  );

  // Get all waiting orders
  const waitingOrders = orderRepository.getWaitingOrders(
    orderData.restaurantId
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
  const estimatedTime = assignOrderToChef(
    chefs,
    currentOrderTime
  );

  return {
    estimatedTime,
    estimatedReadyAt: new Date(
      Date.now() + estimatedTime * 60 * 1000
    ).toISOString(),
    algorithm: "FIFO_CHEF_QUEUE",
  };
}

