const swaggerSpec = require("../config/swagger");
const fs = require("fs");
const path = require("path");

fs.writeFileSync(
  path.join(__dirname, "../swagger-output.json"),
  JSON.stringify(swaggerSpec, null, 2),
);

console.log("✅ swagger-output.json generated successfully");
