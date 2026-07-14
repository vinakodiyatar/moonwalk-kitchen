import * as dishRepository from "../repositories/dish.repository.js";
import { AppError } from "./errors.js";

export function calculateResourceTimes(items) {
  const details = getDishItemPreparationDetails(items);

  const resourceTimes = {};

  for (const detail of details) {
    const totalTime = detail.preparationTime * detail.quantity;

    for (const resource of detail.requiredResources) {
      resourceTimes[resource] = (resourceTimes[resource] || 0) + totalTime;
    }
  }

  return resourceTimes;
}
/**
 * Get detailed resource requirements for order items.
 */
export function getDishItemPreparationDetails(items) {
  return items.map((item) => {
    const dish = dishRepository.getDishById(item.dishId);

    if (!dish) {
      throw new AppError(`Dish with ID ${item.dishId} not found.`, 404);
    }

    let requiredResources;

    try {
      requiredResources = JSON.parse(dish.requiredResources);

      if (!Array.isArray(requiredResources)) {
        throw new Error();
      }
    } catch {
      throw new AppError(`Invalid requiredResources for dish ${item.dishId}`, 500);
    }

    return {
      dishId: item.dishId,
      quantity: item.quantity,
      preparationTime: dish.preparationTime,
      requiredResources,
    };
  });
}

/**
 * Calculates the estimated preparation time of an order
 * based on the maximum workload across all required resources.
 */
export function calculateOrderTotalPrepTime(items) {
  const resourceTimes = calculateResourceTimes(items);

const resourceWorkloads = Object.values(resourceTimes);
  return resourceWorkloads.length ? Math.max(...resourceWorkloads) : 0;
}
/**
 * Find earliest free resource unit and its index.
 */
export function findEarliestFreeResourceUnit(availableUnits) {
  let earliestFreeTime = Infinity;
  let earliestFreeIndex = -1;
  for (let i = 0; i < availableUnits.length; i++) {
    if (availableUnits[i] < earliestFreeTime) {
      earliestFreeTime = availableUnits[i];
      earliestFreeIndex = i;
    }
  }
  return { earliestFreeTime, earliestFreeIndex };
}
