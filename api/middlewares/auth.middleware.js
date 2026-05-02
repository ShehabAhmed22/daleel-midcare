const prisma = require("../config/db");
const jwt = require("jsonwebtoken");

const authenticate = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res
        .status(401)
        .json({ error: "Access denied. No token provided." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        phoneNumber: true,
        whatsAppNumber: true,
        address: true,
        profilePic: true,
        typeofUser: true,
        role: true, // ← IMPORTANT: Need role for authorize middleware
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid token." });
    }

    req.user = user;
    next();
  } catch (error) {
    // Distinguish between different token errors
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token has expired." });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token." });
    }
    // Catch any other errors (like database errors)
    console.error("Authentication error:", error);
    return res.status(500).json({ error: "Authentication failed." });
  }
};

const authorize = (roles = []) => {
  return (req, res, next) => {
    // Ensure roles is always an array
    const rolesArray = Array.isArray(roles) ? roles : [roles];

    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    if (rolesArray.length === 0) {
      return next();
    }

    if (!rolesArray.includes(req.user.role)) {
      return res.status(403).json({
        error: "Insufficient permissions.",
        required: rolesArray,
        current: req.user.role,
      });
    }

    next();
  };
};

const optionalAuthenticate = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      // No token = guest user, continue without auth
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        phoneNumber: true,
        whatsAppNumber: true,
        address: true,
        profilePic: true,
        typeofUser: true,
        role: true, // ← IMPORTANT: Need role for authorize middleware
        createdAt: true,
      },
    });

    req.user = user || null;
    next();
  } catch (error) {
    // Invalid/expired token = treat as guest user
    console.warn("Optional auth failed, treating as guest:", error.message);
    req.user = null;
    next();
  }
};

module.exports = { authenticate, authorize, optionalAuthenticate };
