import db from "../database/db.js";

/**
 * Create a new order
 * @param {object} order - The order object containing restaurantId, status, estimatedTime, estimatedReadyAt, and createdAt.
 * @returns {number} The ID of the newly created order.
 */
export function createOrder(order) {
  // Prepare an SQL statement to insert a new order into the 'Orders' table.
  // Parameters are placeholders (?) to prevent SQL injection.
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

  // Execute the statement with the order data.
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
 * Creates multiple order items associated with a given order ID.
 * @param {number} orderId - The ID of the parent order.
 * @param {Array<object>} items - An array of item objects, each with dishId and quantity.
 */
export function createOrderItems(orderId, items) {
  // Prepare an SQL statement to insert an order item.
  // This statement will be run for each item in the order.
  const statement = db.prepare(`
    INSERT INTO OrderItems (
      orderId,
      dishId,
      quantity
    )
    VALUES (?, ?, ?)
  `);

  // Iterate over each item and execute the insert statement.
  for (const item of items) {
    statement.run(orderId, item.dishId, item.quantity);
  }
}

/**
 * Retrieves kitchen configuration details for a specific restaurant.
 * @param {number} restaurantId - The ID of the restaurant.
 * @returns {object|undefined} The kitchen configuration object, or undefined if not found.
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
 * Retrieves all orders for a given restaurant that are currently in 'WAITING' status.
 * Orders are returned sorted by their creation time in ascending order (FIFO).
 * @param {number} restaurantId - The ID of the restaurant.
 * @returns {Array<object>} A list of waiting order objects.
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
 * Retrieves a single order by its ID.
 * @param {number} orderId - The ID of the order to retrieve.
 * @returns {object|undefined} The order object, or undefined if not found.
 */
export function getOrderById(orderId) {
  return db
    .prepare(
      `
      SELECT *
      FROM Orders
      WHERE id = ?
    `,
    )
    .get(orderId);
}
/**
 * Retrieves all items associated with a specific order.
 * @param {number} orderId - The ID of the order.
 * @returns {Array<object>} A list of order item objects.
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
 * Creates a new entry in the ExecutionLogs table.
 * This log tracks the lifecycle and performance of an order.
 * @param {object} log - The log object containing orderId, algorithm, estimatedTime, actualTime, status, and timestamp.
 */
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

  // Execute the statement with the log data.
  statement.run(
    log.orderId,
    log.algorithm,
    log.estimatedTime,
    log.actualTime,
    log.status,
    log.timestamp,
  );
}

/**
 * Marks an order as completed in the Orders table.
 * @param {number} orderId - The ID of the order to complete.
 * @param {string} completedAt - The ISO string timestamp when the order was completed.
 */
export function completeOrder(orderId, completedAt) {
  const statement = db.prepare(`
    UPDATE Orders
    SET
      status = ?,
      completedAt = ?
    WHERE id = ?
  `);

  // Execute the update statement to change the order's status and set completion time.
  statement.run("COMPLETED", completedAt, orderId);
}
/**
 * Updates an existing execution log entry with the actual completion time and status.
 * @param {number} orderId - The ID of the order whose log is to be updated.
 * @param {number} actualTime - The actual time taken to complete the order in minutes.
 */
export function updateExecutionLog(orderId, actualTime) {
  const statement = db.prepare(`
    UPDATE ExecutionLogs
    SET
      actualTime = ?,
      status = ?
    WHERE orderId = ?
  `);

  // Execute the update statement to record actual time and change log status.
  statement.run(actualTime, "COMPLETED", orderId);
}

/**
 * Get multiple dish details by their IDs
 * @param {Array<number>} dishIds - An array of dish IDs.
 * @returns {Array<object>} A list of dish objects matching the provided IDs.
 */
export function getDishesByIds(dishIds) {
  if (dishIds.length === 0) return [];
  const placeholders = dishIds.map(() => "?").join(", ");
  return db.prepare(`SELECT * FROM Dish WHERE id IN (${placeholders})`).all(...dishIds);
}
