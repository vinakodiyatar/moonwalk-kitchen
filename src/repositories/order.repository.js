import db from "../database/db.js";

/**
 * Create a new order
 */
export function createOrder(order) {
  const statement = db.prepare(`
    INSERT INTO Orders (
      restaurantId,
      status,
      estimatedTime,
      estimatedReadyAt,
      createdAt
    )
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = statement.run(
    order.restaurantId,
    order.status,
    order.estimatedTime,
    order.estimatedReadyAt,
    order.createdAt,
  );

  return result.lastInsertRowid;
}

/**
 * Save all items for an order
 */
export function createOrderItems(orderId, items) {
  const statement = db.prepare(`
    INSERT INTO OrderItems (
      orderId,
      dishId,
      quantity
    )
    VALUES (?, ?, ?)
  `);

  for (const item of items) {
    statement.run(orderId, item.dishId, item.quantity);
  }
}

/**
 * Get kitchen information
 */
export function getKitchenByRestaurantId(restaurantId) {
  return db
    .prepare(
      `
      SELECT *
      FROM Kitchen
      WHERE restaurantId = ?
    `,
    )
    .get(restaurantId);
}

/**
 * Get all waiting orders (FIFO)
 */
export function getWaitingOrders(restaurantId) {
  return db
    .prepare(
      `
      SELECT *
      FROM Orders
      WHERE restaurantId = ?
        AND status = 'WAITING'
      ORDER BY createdAt ASC
    `,
    )
    .all(restaurantId);
}

/**
 * Get an order by id
 */
export function getOrderById(orderId) {
  return db
    .prepare(`
      SELECT *
      FROM Orders
      WHERE id = ?
    `)
    .get(orderId);
}
/**
 * Get items for an order
 */
export function getOrderItems(orderId) {
  return db
    .prepare(
      `
      SELECT *
      FROM OrderItems
      WHERE orderId = ?
    `,
    )
    .all(orderId);
}

/**
 * Get dish details
 */
export function getDishById(dishId) {
  return db
    .prepare(
      `
      SELECT *
      FROM Dish
      WHERE id = ?
    `,
    )
    .get(dishId);
}
export function createExecutionLog(log) {
  const statement = db.prepare(`
    INSERT INTO ExecutionLogs (
      orderId,
      algorithm,
      estimatedTime,
      actualTime,
      status,
      timestamp
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  statement.run(
    log.orderId,
    log.algorithm,
    log.estimatedTime,
    log.actualTime,
    log.status,
    log.timestamp
  );
}


export function completeOrder(orderId, completedAt) {
  const statement = db.prepare(`
    UPDATE Orders
    SET
      status = ?,
      completedAt = ?
    WHERE id = ?
  `);

  statement.run(
    "COMPLETED",
    completedAt,
    orderId
  );
}
export function updateExecutionLog(orderId, actualTime) {
  const statement = db.prepare(`
    UPDATE ExecutionLogs
    SET
      actualTime = ?,
      status = ?
    WHERE orderId = ?
  `);

  statement.run(
    actualTime,
    "COMPLETED",
    orderId
  );
}

/**
 * Get multiple dish details by their IDs
 */
export function getDishesByIds(dishIds) {
  if (dishIds.length === 0) return [];
  const placeholders = dishIds.map(() => "?").join(", ");
  return db
    .prepare(`SELECT * FROM Dish WHERE id IN (${placeholders})`)
    .all(...dishIds);
}