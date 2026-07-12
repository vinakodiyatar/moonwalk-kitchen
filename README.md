# MoonWalk Restaurant ETA System

## Overview

MoonWalk is a space-themed restaurant where customers receive an estimated preparation time (ETA) for every order. This project implements a backend service that calculates realistic preparation times by considering the current kitchen workload and available chefs. The calculated ETA is used to provide customers with a live countdown until their order is expected to be ready.

The solution is designed as a reusable restaurant management backend and can support multiple restaurants by isolating data using a `restaurantId`.

---

# Features

- Create customer orders
- Calculate Estimated Time of Arrival (ETA)
- FIFO (First-In, First-Out) order scheduling
- Chef-aware ETA scheduling
- Remaining countdown calculation
- Order completion workflow
- Execution logging
- Multi-restaurant support
- Request validation using Zod
- Unit tests using Jest
- In-memory SQLite database

---

# Tech Stack

- Node.js
- Express.js
- JavaScript (ES Modules)
- SQLite (better-sqlite3)
- Zod
- Jest
- ESLint (Code linting)
- Prettier (Code formatting)
---

# Project Structure

```text
.
├── README.md
├── package.json
├── src
│   ├── algorithms
│   ├── app.js
│   ├── controllers
│   ├── database
│   ├── middlewares
│   ├── repositories
│   ├── routes
│   ├── server.js
│   ├── services
│   └── validations
└── tests
    └── order.service.test.js
```

---

# Architecture

```text
Client
   │
   ▼
Express Routes
   │
   ▼
Controller Layer
   │
   ▼
Service Layer
   │
   ▼
Repository Layer
   │
   ▼
SQLite Database
```

The project follows a layered architecture where:

- Controllers handle HTTP requests and responses.
- Services contain business logic.
- Repositories interact with the database.
- Database layer manages persistence.

---

# Database Schema

## Restaurant

Stores restaurant information.

| Column | Type    |
| ------ | ------- |
| id     | INTEGER |
| name   | TEXT    |

---

## Kitchen

Stores available kitchen resources.

| Column       | Type    |
| ------------ | ------- |
| id           | INTEGER |
| restaurantId | INTEGER |
| chefCount    | INTEGER |
| ovenCount    | INTEGER |
| grillCount   | INTEGER |

---

## Dish

Stores menu items and preparation times.

| Column          | Type    |
| --------------- | ------- |
| id              | INTEGER |
| restaurantId    | INTEGER |
| name            | TEXT    |
| preparationTime | INTEGER |

---

## Orders

Stores customer orders.

| Column           | Type    |
| ---------------- | ------- |
| id               | INTEGER |
| restaurantId     | INTEGER |
| status           | TEXT    |
| estimatedTime    | INTEGER |
| estimatedReadyAt | TEXT    |
| createdAt        | TEXT    |
| completedAt      | TEXT    |

---

## OrderItems

Stores dishes belonging to an order.

| Column   | Type    |
| -------- | ------- |
| id       | INTEGER |
| orderId  | INTEGER |
| dishId   | INTEGER |
| quantity | INTEGER |

---

## ExecutionLogs

Stores execution details for every order.

| Column        | Type    |
| ------------- | ------- |
| id            | INTEGER |
| orderId       | INTEGER |
| algorithm     | TEXT    |
| estimatedTime | INTEGER |
| actualTime    | INTEGER |
| status        | TEXT    |
| timestamp     | TEXT    |

---

# ETA Calculation Algorithm

The ETA is calculated using a FIFO Chef Queue scheduling algorithm.

## Algorithm Steps

1. Fetch the restaurant's kitchen configuration.
2. Load all waiting orders sorted by creation time.
3. Create a virtual queue of chefs based on the available chef count.
4. Assign existing orders to the first available chef.
5. Calculate the preparation time of the new order.
6. Assign the new order to the chef who becomes available first.
7. Return the estimated completion time.

### Example

Kitchen:

```text
2 Chefs
```

Waiting Orders:

```text
Order 1 → Pizza ×2 → 30 min
Order 2 → Burger ×1 → 10 min
```

Chef allocation:

```text
Chef 1 → 30 min
Chef 2 → 10 min
```

New Order:

```text
Pizza ×1 → 15 min
```

The algorithm assigns the new order to Chef 2 because that chef becomes available first.

---

# API Endpoints

## Create Order

**POST**

```http
/orders
```

### Request

```json
{
  "restaurantId": 1,
  "items": [
    {
      "dishId": 1,
      "quantity": 2
    }
  ]
}
```

### Response

```json
{
  "orderId": 1,
  "estimatedTime": 30,
  "estimatedReadyAt": "...",
  "algorithm": "FIFO_CHEF_QUEUE"
}
```

---

## Get Order

**GET**

```http
/orders/:id
```

### Response

```json
{
  "id": 1,
  "status": "WAITING",
  "estimatedTime": 30,
  "estimatedReadyAt": "...",
  "remainingTime": 24,
  "items": [
    {
      "dishId": 1,
      "quantity": 2
    }
  ]
}
```

---

## Complete Order

**PATCH**

```http
/orders/:id/complete
```

### Response

```json
{
  "message": "Order completed successfully."
}
```
# Debug Endpoints

Temporary debug endpoints were added during development to inspect the in-memory SQLite database, since it cannot be accessed externally.

These routes are intended only for development and debugging purposes and would normally be removed or protected in a production environment.
---
# Error Handling

The application uses centralized error handling middleware to provide consistent API responses.

Common HTTP status codes include:

- 400 Bad Request
- 404 Not Found
- 500 Internal Server Error

Business validation errors are handled using custom application errors, while unexpected exceptions are handled by a global error middleware.
# Validation

Incoming requests are validated using Zod.

Validation rules include:

- `restaurantId` is required.
- At least one order item is required.
- `dishId` must be a positive integer.
- `quantity` must be greater than zero.

Invalid requests return HTTP **400 Bad Request**.

---

# Order Lifecycle

```text
Customer places order
        │
        ▼
WAITING
        │
        ▼
ETA calculated
        │
        ▼
Customer checks countdown
        │
        ▼
COMPLETED
```

---

# Testing

Unit tests are written using Jest.

Current test coverage includes:

- Order creation
- ETA calculation
- FIFO scheduling
- Get order
- Complete order

Run the tests:

```bash
npm test
```
# Code Quality

The project uses:

- ESLint for maintaining consistent code quality.
- Prettier for automatic code formatting.

Run ESLint

```bash
npm run lint
```
Run Prettier

```bash
npm run format
```
---

# Part 2 – Multi-Restaurant Support

The application is designed to support multiple restaurants.

Each restaurant maintains its own:

- Kitchen configuration
- Menu
- Orders
- Execution logs

All operations are scoped using `restaurantId`, allowing the same backend to serve multiple restaurants independently.

---

# Assumptions

- One order is assigned to one chef.
- Orders are processed using FIFO scheduling.
- Preparation times are predefined for each dish.
- ETA calculations currently consider chef availability.
- Oven and grill counts are stored for future scheduling enhancements but are not yet included in the scheduling algorithm.
- SQLite in-memory storage is used for simplicity as suggested in the assignment.

---

# Future Improvements

- Include oven and grill availability in scheduling.
- Support multiple scheduling strategies (FIFO, Shortest Job First, Priority).
- Live countdown updates using WebSockets.
- Persistent database storage.
- Authentication and authorization.
- Kitchen dashboard.
- Performance metrics and analytics.

---

# Installation

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

Run tests:

```bash
npm test
```

---

# Design Decisions

- Layered architecture (Controller → Service → Repository).
- Business logic isolated in the service layer.
- FIFO Chef Queue scheduling for realistic ETA estimation.
- Dynamic countdown calculation using `estimatedReadyAt` instead of storing a decrementing timer.
- Execution logs maintained for every order to compare estimated and actual preparation times.
- Multi-restaurant design achieved using `restaurantId`.

---

# How to Run and Test the Project

## 1. Clone the Repository

```bash
git clone <repository-url>
cd moonwalk-restaurant-eta
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Start the Server

```bash
npm start
```

The server will start on:

```text
http://localhost:3000
```

Since the project uses an **in-memory SQLite database**, the schema and sample data are automatically created every time the server starts.

Console output:

```text
✅ Database schema created successfully.
✅ Database seeded successfully.
Database initialized successfully.
🚀 Server is running on http://localhost:3000
```

---

# Testing the APIs

The APIs can be tested using **Postman**, **Insomnia**, or any REST client.

---

## 1. Create an Order

**POST**

```http
POST /orders
```

Request Body:

```json
{
  "restaurantId": 1,
  "items": [
    {
      "dishId": 1,
      "quantity": 2
    }
  ]
}
```

Expected Response:

```json
{
  "orderId": 1,
  "estimatedTime": 30,
  "estimatedReadyAt": "2026-07-12T10:30:00.000Z",
  "algorithm": "FIFO_CHEF_QUEUE"
}
```

---

## 2. Get Order Details

**GET**

```http
GET /orders/1
```

Expected Response:

```json
{
  "id": 1,
  "status": "WAITING",
  "estimatedTime": 30,
  "estimatedReadyAt": "2026-07-12T10:30:00.000Z",
  "remainingTime": 28,
  "items": [
    {
      "dishId": 1,
      "quantity": 2
    }
  ]
}
```

The `remainingTime` value decreases as time passes and acts as the customer's countdown timer.

---

## 3. Complete an Order

**PATCH**

```http
PATCH /orders/1/complete
```

Expected Response:

```json
{
  "message": "Order completed successfully."
}
```

This updates:

- Order status
- Completion timestamp
- Execution log
- Actual preparation time

---

## 4. Verify Completed Order

**GET**

```http
GET /orders/1
```

Expected Response:

```json
{
  "id": 1,
  "status": "COMPLETED",
  "completedAt": "2026-07-12T10:27:00.000Z"
}
```

---

# Running Unit Tests

Run all Jest tests:

```bash
npm test
```

Expected output:

```text
PASS tests/order.service.test.js

✓ should create a new order
✓ should return an order
✓ should complete an order
✓ should calculate ETA considering kitchen backlog
✓ should reject invalid requests
```

---

# Notes

- The application uses an **in-memory SQLite database (`better-sqlite3`)**, so all data is reset whenever the server restarts.
- Sample restaurants, kitchens, and dishes are automatically seeded during startup.
- The ETA calculation is based on the current kitchen backlog and available kitchen resources according to the implemented scheduling algorithm.
- Execution logs are automatically recorded for every processed order.

# Database Verification

After creating and completing orders, the database can be verified by querying each table.

## Restaurant

```sql
SELECT * FROM Restaurant;
```

Expected:

- Restaurant information exists.
- One record per restaurant.

---

## Kitchen

```sql
SELECT * FROM Kitchen;
```

Expected:

- Kitchen resources for each restaurant.
- Chef, oven, and grill counts are populated.

---

## Dish

```sql
SELECT * FROM Dish;
```

Expected:

- Seeded menu items.
- Preparation time.
- Required kitchen resource for each dish.

---

## Orders

```sql
SELECT * FROM Orders;
```

Verify:

- Order status (`WAITING` or `COMPLETED`)
- Estimated preparation time
- Estimated ready time
- Creation timestamp
- Completion timestamp (after completion)

---

## OrderItems

```sql
SELECT * FROM OrderItems;
```

Verify:

- Correct order-to-dish mapping.
- Quantity for each ordered dish.

---

## ExecutionLogs

```sql
SELECT * FROM ExecutionLogs;
```

Verify:

- Order ID
- Scheduling algorithm used
- Estimated preparation time
- Actual preparation time
- Order status
- Timestamp

# Author

## Author

Vina Kodiyatar

Backend implementation developed as part of the MoonWalk Restaurant ETA System assignment.
