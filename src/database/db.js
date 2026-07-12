import Database from "better-sqlite3";

//creates an in-memory SQLite database.
const db = new Database(":memory:");

// Enable Foreign Keys
db.pragma("foreign_keys = ON");

export default db;
