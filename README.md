# MoonWalk Restaurant ETA System

## Overview

MoonWalk is a space-themed restaurant where customers receive an estimated preparation time (ETA) for every order. This project implements a backend service that calculates realistic preparation times by considering the current kitchen workload and available chefs. The calculated ETA is used to provide customers with a live countdown until their order is expected to be ready.

The solution is designed as a reusable restaurant management backend and can support multiple restaurants by isolating data using a `restaurantId`.

---

# Features

* Create customer orders
* Calculate Estimated Time of Arrival (ETA)
* FIFO (First-In, First-Out) order scheduling
* Chef-aware scheduling algorithm
* Remaining countdown calculation
* Order completion workflow
* Execution logging
* Multi-restaurant support
* Request validation using Zod
* Unit tests using Jest
* In-memory SQLite database

---

# Tech Stack

* Node.js
* Express.js
* JavaScript (ES Modules)
* SQLite (better-sqlite3)
* Zod
* Jest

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

* Controllers handle HTTP requests and responses.
* Services contain business logic.
* Repositories interact with the database.
* Database layer manages persistence.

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

---

# Validation

Incoming requests are validated using Zod.

Validation rules include:

* `restaurantId` is required.
* At least one order item is required.
* `dishId` must be a positive integer.
* `quantity` must be greater than zero.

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

* Order creation
* ETA calculation
* FIFO scheduling
* Get order
* Complete order

Run the tests:

```bash
npm test
```

---

# Part 2 – Multi-Restaurant Support

The application is designed to support multiple restaurants.

Each restaurant maintains its own:

* Kitchen configuration
* Menu
* Orders
* Execution logs

All operations are scoped using `restaurantId`, allowing the same backend to serve multiple restaurants independently.

---

# Assumptions

* One order is assigned to one chef.
* Orders are processed using FIFO scheduling.
* Preparation times are predefined for each dish.
* ETA calculations currently consider chef availability.
* Oven and grill counts are stored for future scheduling enhancements but are not yet included in the scheduling algorithm.
* SQLite in-memory storage is used for simplicity as suggested in the assignment.

---

# Future Improvements

* Include oven and grill availability in scheduling.
* Support multiple scheduling strategies (FIFO, Shortest Job First, Priority).
* Live countdown updates using WebSockets.
* Persistent database storage.
* Authentication and authorization.
* Kitchen dashboard.
* Performance metrics and analytics.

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

* Layered architecture (Controller → Service → Repository).
* Business logic isolated in the service layer.
* FIFO Chef Queue scheduling for realistic ETA estimation.
* Dynamic countdown calculation using `estimatedReadyAt` instead of storing a decrementing timer.
* Execution logs maintained for every order to compare estimated and actual preparation times.
* Multi-restaurant design achieved using `restaurantId`.

---

# Author

Backend implementation completed as part of the MoonWalk Restaurant ETA System assignment.
