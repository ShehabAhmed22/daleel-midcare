const swaggerJsDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API",
      version: "1.0.0",
    },
    servers: [
      {
        url: "http://localhost:8080",
      },
    ],

    // 🔥 مهم جداً
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },

    // 🔥 يخلي التوكن شغال على كل الـ APIs
    security: [
      {
        bearerAuth: [],
      },
    ],
  },

  apis: ["./modules/**/*.route.js"],
};

module.exports = swaggerJsDoc(options);
