import {
  calculateOrderTotalPrepTime,
  findEarliestFreeResourceUnit,
  getDishItemPreparationDetails,
} from "../utils/resource.utils.js";

/**
 * Shortest Job Next (SJN)
 * Orders with the smallest total preparation time are processed first.
 */
export function calculateShortestJobNext({ waitingOrders, newOrder, kitchen, getOrderItems }) {
  // Tracks when each resource unit becomes available.
  const resourceFreeTimes = {
    chef: Array(kitchen.chefCount).fill(0),
    oven: Array(kitchen.ovenCount).fill(0),
    grill: Array(kitchen.grillCount).fill(0),
  };

  // Load waiting orders.
  const allOrders = waitingOrders.map((order) => ({
    items: getOrderItems(order.id),
    totalPrepTime: calculateOrderTotalPrepTime(getOrderItems(order.id)),
    isNewOrder: false,
  }));

  // Add the new order.
  allOrders.push({
    items: newOrder.items,
    totalPrepTime: calculateOrderTotalPrepTime(newOrder.items),
    isNewOrder: true,
  });

  // Shortest jobs first.
  allOrders.sort((a, b) => a.totalPrepTime - b.totalPrepTime);

  let newOrderEstimatedCompletionTime = 0;

  // Schedule every order.
  for (const order of allOrders) {
    const dishPreparationDetails = getDishItemPreparationDetails(order.items);

    // Ensures dishes within the same order are prepared sequentially.
    let orderCompletionTime = 0;

    for (const dish of dishPreparationDetails) {
      const { quantity, preparationTime, requiredResources } = dish;

      const dishPreparationTime = preparationTime * quantity;

      let earliestResourceAvailableTime = 0;
      const assignedResources = {};

      // Find the earliest available resource unit.
      for (const resourceType of requiredResources) {
        const availableUnits = resourceFreeTimes[resourceType];

        if (!availableUnits?.length) {
          throw new Error(`Required resource '${resourceType}' not available in kitchen.`);
        }

        const { earliestFreeTime, earliestFreeIndex } =
          findEarliestFreeResourceUnit(availableUnits);

        earliestResourceAvailableTime = Math.max(earliestResourceAvailableTime, earliestFreeTime);

        assignedResources[resourceType] = earliestFreeIndex;
      }

      // Dish starts only after:
      // 1. All required resources are free.
      // 2. Previous dish in the same order is completed.
      const dishStartTime = Math.max(earliestResourceAvailableTime, orderCompletionTime);

      const dishFinishTime = dishStartTime + dishPreparationTime;

      // Reserve selected resources until dish finishes.
      for (const resourceType of requiredResources) {
        const resourceIndex = assignedResources[resourceType];
        resourceFreeTimes[resourceType][resourceIndex] = dishFinishTime;
      }

      orderCompletionTime = dishFinishTime;
    }

    if (order.isNewOrder) {
      newOrderEstimatedCompletionTime = orderCompletionTime;
    }
  }

  return {
    estimatedTime: newOrderEstimatedCompletionTime,
    algorithm: "SHORTEST_JOB_NEXT",
  };
}
