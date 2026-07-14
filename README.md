# MoonWalk Kitchen – Order ETA Scheduling System

## Overview

MoonWalk is a space-themed restaurant where customers expect an accurate countdown timer after placing an order.

This project implements a backend service that estimates the preparation time (ETA) of an order by considering the current kitchen backlog, available kitchen resources, and the selected scheduling strategy. The calculated ETA is returned to the customer while execution details are stored for future analysis and performance tracking.

The solution is designed to be modular, extensible, and easy to maintain by separating business logic, scheduling algorithms, and database operations.

---

# Assignment Requirements Covered

## Part 1

✔ Calculate ETA considering:

- Current waiting orders
- Kitchen resources
- Dish preparation time
- Restaurant backlog

✔ Record execution details:

- Timestamp
- Estimated preparation time
- Actual elapsed time
- Order status
- Scheduling algorithm used

✔ SQLite database implementation

✔ Automated tests

---

## Part 2

The solution is designed to support multiple restaurants.

Each restaurant maintains its own:

- Kitchen
- Resources
- Dishes
- Orders
- Execution Logs

The scheduling algorithms work independently for each restaurant.

---

# Design Decisions

The solution was designed around three core principles.

## Repository Pattern

Database access is isolated inside repository classes while business logic remains inside the service layer.

Benefits:

- Separation of concerns
- Easier testing
- Easier maintenance
- Database can be replaced without changing business logic

---

## Strategy-Based Scheduling

ETA calculation is implemented using independent scheduling algorithms.

Currently supported:

- FIFO Resource Queue
- Shortest Job Next (SJN)

The service layer selects the required strategy at runtime, making it easy to introduce new scheduling algorithms in the future.

---

## Resource-Aware Scheduling

ETA is calculated using actual kitchen resources instead of preparation time alone.

Supported resources:

- Chef
- Oven
- Grill

Each dish specifies which resources it requires.

Example:

```json
["chef", "oven"]
```

Resources remain occupied until the dish preparation is completed.

This produces a more realistic ETA than a simple queue-based approach.

---

# Features

- Restaurant management
- Kitchen resource management
- Dish management
- Order creation
- ETA calculation
- FIFO scheduling
- Shortest Job Next scheduling
- Resource-aware scheduling
- Execution logging
- Input validation using Zod
- Centralized error handling
- SQLite database
- Unit and integration tests

---

# Architecture

The project follows a layered architecture.

```

Routes
│
▼
Controllers
│
▼
Services
│
▼
Scheduling Algorithms
│
▼
Repositories
│
▼
SQLite Database

```

## Responsibilities

### Controllers

- Receive HTTP requests
- Validate input
- Return responses

---

### Services

Contain the application's business logic.

Responsibilities:

- Create orders
- Calculate ETA
- Choose scheduling algorithm
- Coordinate repositories

---

### Scheduling Algorithms

Responsible only for ETA calculation.

Implemented strategies:

- FIFO Resource Queue
- Shortest Job Next

New scheduling strategies can be added without modifying existing services.

---

### Repositories

Responsible for:

- Reading data
- Writing data
- SQL queries

Repositories never contain business logic.

---

# Scheduling Strategies

## FIFO Resource Queue

Orders are processed in the order they arrive.

Kitchen resources are allocated sequentially.

Advantages:

- Fair scheduling
- Predictable
- Easy to understand

Best suited for restaurants where customer fairness is the highest priority.

---

## Shortest Job Next (SJN)

Orders are sorted by estimated preparation time.

Smaller orders are completed first.

Advantages:

- Lower average waiting time
- Better kitchen throughput

Trade-off:

Large orders may wait longer.

---

# ETA Calculation

ETA is calculated using:

- Current waiting orders
- Dish preparation time
- Kitchen resources
- Scheduling algorithm

Processing flow:

```

New Order
│
▼
Load Waiting Orders
│
▼
Calculate Resource Requirements
│
▼
Execute Scheduling Algorithm
│
▼
Estimate Completion Time
│
▼
Return ETA
│
▼
Store Execution Log

```

The API returns:

```json
{
  "estimatedTime": 18,
  "estimatedReadyAt": "2026-07-14T12:35:00.000Z",
  "algorithm": "FIFO_RESOURCE_QUEUE"
}
```

---

# Kitchen Resources

Each restaurant owns its own kitchen.

Example:

| Resource | Count |
|----------|------:|
| Chef | 3 |
| Oven | 2 |
| Grill | 1 |

Each dish defines the resources required for preparation.

Example:

Pizza

```json
["chef", "oven"]
```

Burger

```json
["chef", "grill"]
```

During scheduling, resources are reserved until preparation is completed.

---

# Database Design

The application consists of the following entities.

```

Restaurant
│
├── Kitchen
│
├── Dish
│
├── Order
│
├── OrderItem
│
└── ExecutionLog

```

---

## Execution Log

Each completed order records:

- Order ID
- Restaurant ID
- Timestamp
- Estimated preparation time
- Actual elapsed time
- Order status
- Scheduling algorithm
- Completion time

Execution logs help evaluate scheduling performance and ETA accuracy.

---

# API Endpoints

## Restaurants

### Create Restaurant

POST

```
/restaurants
```

---

## Kitchens

### Configure Kitchen

POST

```
/kitchens
```

---

## Dishes

### Create Dish

POST

```
/dishes
```

---

## Orders

### Create Order

POST

```
/orders
```

Response:

```json
{
  "estimatedTime": 18,
  "estimatedReadyAt": "2026-07-14T12:35:00.000Z",
  "algorithm": "FIFO_RESOURCE_QUEUE"
}
```

---

### Get Order

GET

```
/orders/:id
```

---

### Complete Order

PATCH

```
/orders/:id/complete
```

---

# Validation

Incoming requests are validated using **Zod**.

Examples include:

- Required fields
- Invalid IDs
- Missing order items
- Invalid scheduling strategy

Invalid requests return appropriate HTTP 400 responses.

---

# Error Handling

The project uses a centralized `AppError` class.

Examples:

- Restaurant not found
- Kitchen not configured
- Dish not found
- Invalid scheduling strategy
- Invalid request body
- Missing kitchen resources

---

# Running the Project

## Install dependencies

```bash
npm install
```

---

## Start the application

```bash
npm start
```

Development mode

```bash
npm run dev
```

---

# Running Tests

```bash
npm test
```

The test suite covers:

- Repository operations
- ETA calculation
- Scheduling algorithms
- Validation
- Order APIs

---

# Project Structure

```
src/
├── algorithms/
│   ├── fifoResourceQueue.js
│   └── shortestJobNext.js
│
├── controllers/
├── database/
├── middleware/
├── repositories/
├── routes/
├── services/
├── tests/
├── utils/
└── app.js
```

---

# Scalability Considerations

SQLite is used for simplicity and quick setup.

The architecture allows replacing SQLite with PostgreSQL or MySQL by modifying only the repository layer.

Potential production improvements include:

- PostgreSQL
- Redis caching
- Message queues
- Distributed locking
- Multiple kitchen support
- Live ETA updates using WebSockets
- Horizontal application scaling

---

# Assumptions

- Each restaurant has its own kitchen.
- Kitchen resources are fixed.
- Resources are reserved until a dish is completed.
- Waiting orders are considered during ETA calculation.
- ETA depends on the selected scheduling strategy.

---

# Future Improvements

- Priority-based scheduling
- Round Robin scheduling
- Multiple kitchens per restaurant
- Dynamic chef availability
- Resource utilization dashboard
- Historical ETA analytics
- Machine learning-based ETA prediction
- Real-time order tracking

---

# Tech Stack

- Node.js
- Express.js
- SQLite (better-sqlite3)
- Zod
- Jest

---

# Conclusion

This project provides a modular and extensible backend solution for estimating restaurant order preparation time using resource-aware scheduling algorithms.

The implementation emphasizes clean architecture, separation of concerns, extensibility, and maintainability while satisfying the assignment requirements of ETA calculation, execution logging, multiple restaurant support, scheduling strategy selection, and automated testing.

The design allows additional scheduling algorithms, database engines, and production optimizations to be introduced with minimal changes to the existing codebase.