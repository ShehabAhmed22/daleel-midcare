const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const swaggerJsdoc = require("swagger-jsdoc");

const { errorHandler } = require("./middlewares/error.middleware");

dotenv.config();

const prisma = require("./config/db");

// ── Routes ────────────────────────────────────────────────────────────────────
const userRoute = require("./modules/user/routes/user.route");
const categoryRoute = require("./modules/category/routes/category.route");
const serviceRoute = require("./modules/service/routes/service.route");
const thingRoute = require("./modules/thing/routes/thing.route");
const authRoute = require("./modules/auth/routes/auth.route");

const app = express();
const PORT = process.env.PORT || 8080;
const PROD_URL = "https://hospital-admin-lemon.vercel.app";
const BACKEND_URL = "https://hospital-api-rosy-five.vercel.app";

// ── Swagger (generated at runtime) ───────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Hospital API",
      version: "1.0.0",
      description: "API documentation",
    },
    servers: [
      {
        url: BACKEND_URL,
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

const swaggerDocument = swaggerJsdoc(swaggerOptions);

// ── Core Middleware ───────────────────────────────────────────────────────────
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet({ contentSecurityPolicy: false }));

const corsOptions = {
  origin: ["http://localhost:5173", "http://localhost:5174", PROD_URL],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  exposedHeaders: ["Set-Cookie"],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get("/", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ message: "Server and database connected successfully!" });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Database connection failed", details: error.message });
  }
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/services", serviceRoute);
app.use("/api/things", thingRoute);

// ── Swagger ───────────────────────────────────────────────────────────────────
app.get("/api-docs/swagger.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerDocument);
});

app.get("/api-docs", (req, res) => {
  const specUrl = `${BACKEND_URL}/api-docs/swagger.json`;
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Hospital API Docs</title>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
        <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
        <script>
          window.onload = function() {
            SwaggerUIBundle({
              url: "${specUrl}",
              dom_id: '#swagger-ui',
              presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIStandalonePreset
              ],
              layout: "StandaloneLayout",
              persistAuthorization: true,
            })
          }
        </script>
      </body>
    </html>
  `);
});

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on PORT ${PORT}`);
  console.log(`📄 Swagger Docs (local): http://localhost:${PORT}/api-docs`);
  console.log(`📄 Swagger Docs (prod):  ${BACKEND_URL}/api-docs`);
});

module.exports = app;

// node scripts/generate-swagger.js
