import { calculateFifoResourceQueue } from "../algorithms/fifoResourceQueue.js";
import { calculateShortestJobNext } from "../algorithms/shortestJobNext.js";
import * as orderRepository from "../repositories/order.repository.js";
import { calculateResourceTimes } from "../utils/resource.utils.js";
import { AppError } from "../utils/errors.js";

export function calculateETA(orderData, kitchen, strategy = "FIFO_RESOURCE_QUEUE") {
  const waitingOrders = orderRepository.getWaitingOrders(orderData.restaurantId);

  let result;

  if (strategy === "FIFO_RESOURCE_QUEUE") {
    result = calculateFifoResourceQueue({
      waitingOrders,
      newOrder: orderData,
      kitchen,
      getOrderItems: orderRepository.getOrderItems,
      calculateResourceTimes,
    });
  } else if (strategy === "SHORTEST_JOB_NEXT") {
    result = calculateShortestJobNext({
      waitingOrders,
      newOrder: orderData,
      kitchen,
      getOrderItems: orderRepository.getOrderItems,
    });
  } else {
    throw new AppError(`Unknown scheduling strategy: ${strategy}`, 400);
  }

  return {
    ...result,
    estimatedReadyAt: new Date(Date.now() + result.estimatedTime * 60 * 1000).toISOString(),
  };
}
