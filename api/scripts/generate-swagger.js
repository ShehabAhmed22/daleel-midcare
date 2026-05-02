// scripts/generate-swagger.js
const swaggerJsdoc = require("swagger-jsdoc");
const fs = require("fs");
const path = require("path");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Hospital API",
      version: "1.0.0",
      description: "API documentation",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  // ✅ Absolute path — works on both local and Vercel
  apis: [path.join(__dirname, "../modules/**/routes/*.route.js")],
};

const swaggerSpec = swaggerJsdoc(options);

console.log("📋 Paths found:", Object.keys(swaggerSpec.paths || {}));

fs.writeFileSync(
  path.join(__dirname, "../swagger-output.json"),
  JSON.stringify(swaggerSpec, null, 2),
);

console.log("✅ swagger-output.json generated successfully");
