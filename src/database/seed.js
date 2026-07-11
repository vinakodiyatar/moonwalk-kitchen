import db from "./db.js";

export function seedDatabase() {
  console.log("🌱 Seeding database...");

  // Restaurant
  const restaurantResult = db
    .prepare(
      `
      INSERT INTO Restaurant (name)
      VALUES (?)
    `
    )
    .run("MoonWalk");

  const restaurantId = restaurantResult.lastInsertRowid;

  // Kitchen
  db.prepare(
    `
      INSERT INTO Kitchen (
        restaurantId,
        chefCount,
        ovenCount,
        grillCount
      )
      VALUES (?, ?, ?, ?)
    `
  ).run(
    restaurantId,
    2, // chefs
    1, // ovens
    1 // grills
  );

  // Dishes
  const dishes = [
    { name: "Pizza", preparationTime: 15 },
    { name: "Burger", preparationTime: 10 },
    { name: "Pasta", preparationTime: 20 },
    { name: "Fries", preparationTime: 8 },
    { name: "Salad", preparationTime: 5 },
  ];

  const insertDish = db.prepare(`
    INSERT INTO Dish (
      restaurantId,
      name,
      preparationTime
    )
    VALUES (?, ?, ?)
  `);

  for (const dish of dishes) {
    insertDish.run(
      restaurantId,
      dish.name,
      dish.preparationTime
    );
  }

  console.log("✅ Database seeded successfully.");
}