const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Hospital API",
      version: "1.0.0",
      description: "API documentation",
    },
    servers: [
      {
        url: "https://hospital-api-rosy-five.vercel.app",
        description: "Production server",
      },
      {
        url: "http://localhost:8080",
        description: "Local development",
      },
    ],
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
  apis: ["./modules/**/routes/*.route.js"],
};

module.exports = swaggerJsdoc(options);
