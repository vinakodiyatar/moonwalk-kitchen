import db from "./db.js";
import { createSchema } from "./schema.js";
import { seedDatabase } from "./seed.js";

createSchema();
seedDatabase();

console.table(db.prepare("SELECT * FROM Restaurant").all());
console.log("Restaurants");
console.table(
  db.prepare("SELECT * FROM Restaurant").all()
);

console.log("Kitchen");
console.table(
  db.prepare("SELECT * FROM Kitchen").all()
);

console.log("Dishes");
console.table(
  db.prepare("SELECT * FROM Dish").all()
);