import db from "./db.js";

const result = db.prepare("SELECT 1 + 1 AS result").get();

console.log(result);