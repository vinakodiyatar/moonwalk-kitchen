import * as debugRepository from "../repositories/debug.repository.js";

export function getDebugOrders() {
  return debugRepository.getAllOrders();
}

export function getDebugLogs() {
  return debugRepository.getAllExecutionLogs();
}

export function getDebugDishes() {
  return debugRepository.getAllDishes();
}

export function getDebugRestaurants() {
  return debugRepository.getAllRestaurants();
}

export function getDebugKitchens() {
  return debugRepository.getAllKitchens();
}
