const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const { errorHandler } = require("./middlewares/error.middleware");
// const { apiLimiter } = require("./middlewares/rateLimiter.middleware");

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

// ── Core Middleware ───────────────────────────────────────────────────────────
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  helmet({
    contentSecurityPolicy: false, // required for Swagger UI to load correctly
  }),
);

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

// ── Rate Limiter ──────────────────────────────────────────────────────────────
// app.use("/api", apiLimiter);

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/services", serviceRoute);
app.use("/api/things", thingRoute);

// ── Swagger ───────────────────────────────────────────────────────────────────
app.get("/api-docs/swagger.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: "Hospital API Docs",
  }),
);

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on PORT ${PORT}`);
  console.log(`📄 Swagger Docs (local): http://localhost:${PORT}/api-docs`);
  console.log(`📄 Swagger Docs (prod):  ${BACKEND_URL}/api-docs`);
});

module.exports = app;
