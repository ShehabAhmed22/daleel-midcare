const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const fs = require("fs");
const path = require("path");

const { errorHandler } = require("./middlewares/error.middleware");

dotenv.config();

const prisma = require("./config/db");

// ── Routes ────────────────────────────────────────────────────────────────────
const userRoute = require("./modules/user/routes/user.route");
const categoryRoute = require("./modules/category/routes/category.route");
const serviceRoute = require("./modules/service/routes/service.route");
const thingRoute = require("./modules/thing/routes/thing.route");
const authRoute = require("./modules/auth/routes/auth.route");
const advertisementRoute = require("./modules/advertisement/routes/advertisement.route");

const app = express();
const PORT = process.env.PORT || 8080;
const PROD_URL = "https://hospital-admin-lemon.vercel.app";
const IS_PROD = process.env.NODE_ENV === "production";

// ── Load Swagger Spec ─────────────────────────────────────────────────────────
let swaggerDocument;
const swaggerOutputPath = path.join(__dirname, "swagger-output.json");

if (fs.existsSync(swaggerOutputPath)) {
  swaggerDocument = require("./swagger-output.json");
} else {
  swaggerDocument = require("./config/swagger");
}

// ── Core Middleware ───────────────────────────────────────────────────────────
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet({ contentSecurityPolicy: false }));

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://hospital-admin-lemon.vercel.app",
    ];

    // Allow requests with no origin (mobile apps, curl, Postman)
    // AND allow any vercel preview deployments
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      origin.endsWith(".vercel.app")
    ) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  exposedHeaders: ["Set-Cookie"],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
app.options("*", cors(corsOptions)); // <-- Add this line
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
app.use("/api/advertisements", advertisementRoute);

// ── Swagger JSON (dynamic server URL) ────────────────────────────────────────
app.get("/api-docs/swagger.json", (req, res) => {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.get("host");
  const baseUrl = `${protocol}://${host}`;

  const isLocal = host.includes("localhost");

  const dynamicSpec = {
    ...swaggerDocument,
    servers: [
      {
        url: baseUrl,
        description: isLocal ? "Local development" : "Production server",
      },
    ],
  };

  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.send(dynamicSpec);
});

// ── Swagger UI (dynamic swagger.json URL) ────────────────────────────────────
app.get("/api-docs", (req, res) => {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.get("host");
  const swaggerJsonUrl = `${protocol}://${host}/api-docs/swagger.json`;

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
              url: "${swaggerJsonUrl}",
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
});

module.exports = app;

// node scripts/generate-swagger.js
