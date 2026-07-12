import app from "./app.js";
import dotenv from "dotenv";
import { initializeDatabase } from "./database/index.js";

dotenv.config();
const PORT = process.env.PORT || 8000;

initializeDatabase();

const server = app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
console.log("Server listening:", server.listening);

server.on("close", () => {
  console.log("❌ Server closed");
});

server.on("error", (err) => {
  console.error("❌ Server error:", err);
});
