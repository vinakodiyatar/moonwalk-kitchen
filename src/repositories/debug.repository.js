import db from "../database/db.js";

export function getAllOrders() {
  return db.prepare("SELECT * FROM Orders").all();
}

export function getAllExecutionLogs() {
  return db.prepare("SELECT * FROM ExecutionLogs").all();
}

export function getAllDishes() {
  return db.prepare("SELECT * FROM Dish").all();
}

export function getAllRestaurants() {
  return db.prepare("SELECT * FROM Restaurant").all();
}

export function getAllKitchens() {
  return db.prepare("SELECT * FROM Kitchen").all();
}
