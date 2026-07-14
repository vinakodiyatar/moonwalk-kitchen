import db from "./db.js";

export function seedDatabase() {
  console.log("Seeding database..."); // Log seeding start

  // Restaurant
  const restaurantResult = db
    .prepare(
      `
      INSERT INTO Restaurant (name)
      VALUES (?)
    `,
    )
    .run("MoonWalk");

  const restaurantId = restaurantResult.lastInsertRowid;

  // Kitchen configuration
  db.prepare(
    `
      INSERT INTO Kitchen (
        restaurantId,
        chefCount,
        ovenCount,
        grillCount
      )
      VALUES (?, ?, ?, ?)
    `,
  ).run(
    restaurantId,
    2, // chefs
    1, // ovens
    1, // grills
  );

  // Dish definitions
  const dishes = [
    { name: "Pizza", preparationTime: 15, requiredResources: ["chef", "oven"] },
    { name: "Burger", preparationTime: 10, requiredResources: ["chef", "grill"] },
    { name: "Pasta", preparationTime: 20, requiredResources: ["chef"] },
    { name: "Fries", preparationTime: 8, requiredResources: ["oven"] },
    { name: "Salad", preparationTime: 5, requiredResources: ["chef"] },
  ];

  const insertDish = db.prepare(`
  INSERT INTO Dish (restaurantId, name, preparationTime, requiredResources)
  VALUES (?, ?, ?, JSON(?))
`);

  for (const dish of dishes) {
    insertDish.run(restaurantId, dish.name, dish.preparationTime, JSON.stringify(dish.requiredResources));
  }

  console.log("Database seeded successfully."); // Log seeding completion
}
