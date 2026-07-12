import * as debugService from "../services/debug.service.js";

export function getOrders(req, res) {
  const orders = debugService.getDebugOrders();
  res.json(orders);
}

export function getLogs(req, res) {
  const logs = debugService.getDebugLogs();
  res.json(logs);
}

export function getDishes(req, res) {
  const dishes = debugService.getDebugDishes();
  res.json(dishes);
}

export function getRestaurants(req, res) {
  const restaurants = debugService.getDebugRestaurants();
  res.json(restaurants);
}

export function getKitchens(req, res) {
  const kitchens = debugService.getDebugKitchens();
  res.json(kitchens);
}
