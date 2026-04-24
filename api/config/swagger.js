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
        url: "https://hospital-ih45jlapr-mostafas-projects-f004e271.vercel.app",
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
