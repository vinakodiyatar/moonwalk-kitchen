import app from "./app.js";
import { initializeDatabase } from "./database/index.js";

const PORT = process.env.PORT || 9090;

initializeDatabase();

const server = app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
import db from "./database/db.js";

console.table(
  db.prepare("SELECT * FROM Orders").all()
);
console.log("Server listening:", server.listening);

server.on("close", () => {
  console.log("❌ Server closed");
});

server.on("error", (err) => {
  console.error("❌ Server error:", err);
});
