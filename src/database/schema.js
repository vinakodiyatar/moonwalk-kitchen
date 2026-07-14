import db from "./db.js";

export function createSchema() {
  db.exec(`
 CREATE TABLE IF NOT EXISTS Restaurant (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);

    CREATE TABLE IF NOT EXISTS Kitchen (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      restaurantId INTEGER NOT NULL,
      chefCount INTEGER NOT NULL,
      ovenCount INTEGER NOT NULL,
      grillCount INTEGER NOT NULL,

      FOREIGN KEY (restaurantId)
        REFERENCES Restaurant(id)
    );

  CREATE TABLE  IF NOT EXISTS Dish (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  restaurantId INTEGER NOT NULL,
  name TEXT NOT NULL,
  preparationTime INTEGER NOT NULL,
  requiredResources TEXT,

  FOREIGN KEY (restaurantId)
    REFERENCES Restaurant(id)
);

CREATE TABLE IF NOT EXISTS Orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurantId INTEGER NOT NULL,
    status TEXT NOT NULL,
    estimatedTime INTEGER NOT NULL,
    estimatedReadyAt TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    completedAt TEXT,

    FOREIGN KEY (restaurantId)
      REFERENCES Restaurant(id)
);

    CREATE TABLE IF NOT EXISTS OrderItems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER NOT NULL,
      dishId INTEGER NOT NULL,
      quantity INTEGER NOT NULL,

      FOREIGN KEY (orderId)
        REFERENCES Orders(id),
      FOREIGN KEY (dishId)
        REFERENCES Dish(id)
    );

    CREATE TABLE IF NOT EXISTS ExecutionLogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER NOT NULL,
      algorithm TEXT NOT NULL,
      estimatedTime INTEGER NOT NULL,
      actualTime INTEGER,
      status TEXT NOT NULL,
      timestamp TEXT NOT NULL,

      FOREIGN KEY (orderId)
        REFERENCES Orders(id)
    );
  `);

  console.log("Database schema created successfully.");
}
