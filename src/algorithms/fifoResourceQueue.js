import { findEarliestFreeResourceUnit, calculateResourceTimes } from "../utils/resource.utils.js";

// First-In, First-Out (FIFO) algorithm
export function calculateFifoResourceQueue({
  waitingOrders,
  newOrder,
  kitchen,
  getOrderItems, // Used to get items for waiting orders
}) {
  // Track when each resource unit becomes available.
  const resourceFreeTimes = {
    // Resource availability
    chef: Array(kitchen.chefCount).fill(0),
    oven: Array(kitchen.ovenCount).fill(0),
    grill: Array(kitchen.grillCount).fill(0),
  };
  console.log("resourceFreeTimes", resourceFreeTimes);

  // Waiting orders are processed first, then the new order.
  const ordersToProcess = waitingOrders.map((order) => ({
    ...order,
    items: getOrderItems(order.id),
  }));

  ordersToProcess.push({
    ...newOrder,
    items: newOrder.items,
  });

  let newOrderEstimatedCompletionTime = 0;

  for (const order of ordersToProcess) {
    const isNewOrder = order === ordersToProcess[ordersToProcess.length - 1];
    const requiredResourceTimes = calculateResourceTimes(order.items);

    let earliestStartTime = 0;
    const assignedResources = {};

    // Find earliest available unit for each resource
    for (const resourceType in requiredResourceTimes) {
      const requiredTime = requiredResourceTimes[resourceType];

      if (requiredTime <= 0) continue;

      const availableUnits = resourceFreeTimes[resourceType];

      if (!availableUnits || availableUnits.length === 0) {
        throw new Error(`Required resource '${resourceType}' not available in kitchen.`);
      }

      const { earliestFreeTime, earliestFreeIndex } = findEarliestFreeResourceUnit(availableUnits);

      earliestStartTime = Math.max(earliestStartTime, earliestFreeTime);
      assignedResources[resourceType] = earliestFreeIndex;
    }

    // Reserve resources
    let finishTime = earliestStartTime;

    for (const resourceType in requiredResourceTimes) {
      const requiredTime = requiredResourceTimes[resourceType];

      if (requiredTime <= 0) continue;

      const resourceIndex = assignedResources[resourceType];

      resourceFreeTimes[resourceType][resourceIndex] = earliestStartTime + requiredTime;

      finishTime = Math.max(finishTime, earliestStartTime + requiredTime);
    }

    // Save new order's completion time
    if (isNewOrder) {
      newOrderEstimatedCompletionTime = finishTime;
    }
  }

  return {
    estimatedTime: newOrderEstimatedCompletionTime,
    algorithm: "FIFO_RESOURCE_QUEUE",
  };
}
