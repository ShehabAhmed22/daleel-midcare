// scripts/generate-swagger.js
const swaggerSpec = require("../config/swagger");
const fs = require("fs");
const path = require("path");

// Log what's being generated so you can verify
console.log("📋 Paths found:", Object.keys(swaggerSpec.paths || {}));

fs.writeFileSync(
  path.join(__dirname, "../swagger-output.json"),
  JSON.stringify(swaggerSpec, null, 2),
);

console.log("✅ swagger-output.json generated successfully");
