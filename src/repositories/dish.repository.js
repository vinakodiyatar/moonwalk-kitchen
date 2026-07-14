import db from "../database/db.js";

//Retrieves a single dish by its ID.

export function getDishById(dishId) {
  return db.prepare("SELECT * FROM Dish WHERE id = ?").get(dishId);
}