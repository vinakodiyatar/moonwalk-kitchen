import { createSchema } from "./schema.js";
import { seedDatabase } from "./seed.js";


export function initializeDatabase() {
  createSchema();
  seedDatabase();

  console.log("Database initialized successfully.");
}