const prisma = require("../../../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ─────────────────────────────────────────────────────────────
// Generate JWT
// ─────────────────────────────────────────────────────────────
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// ─────────────────────────────────────────────────────────────
// Register
// ─────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, email, password, phoneNumber, typeofUser } = req.body;

    // Validate
    if (!username || !email || !password || !phoneNumber) {
      return res.status(400).json({
        error:
          "All fields are required (username, email, password, phoneNumber)",
      });
    }

    // Check existing email
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Check existing username
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername) {
      return res.status(400).json({ error: "Username already exists" });
    }

    // Check existing phone
    const existingPhone = await prisma.user.findFirst({
      where: { phoneNumber },
    });

    if (existingPhone) {
      return res.status(400).json({ error: "Phone number already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        phoneNumber,
        typeofUser: typeofUser || "NORMAL",
      },
      select: {
        id: true,
        username: true,
        email: true,
        phoneNumber: true,
        role: true,
        createdAt: true,
      },
    });

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      message: "User registered successfully",
      user,
      token,
    });
  } catch (error) {
    res.status(500).json({
      error: "Registration failed",
      details: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// Login
// ─────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    // Check user
    const user = await prisma.user.findUnique({
      where: { phoneNumber },
    });

    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: "Wrong password" });
    }

    const token = generateToken(user.id);

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.log(error); // 👈 مهم
    res.status(500).json({
      error: "Login failed",
      details: error.message, // 👈 ده الأهم
    });
  }
};

// ─────────────────────────────────────────────────────────────
// Logout
// ─────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: "Logout failed" });
  }
};

// ─────────────────────────────────────────────────────────────
// Get Profile
// ─────────────────────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        email: true,
        phoneNumber: true,
        whatsAppNumber: true,
        address: true,
        typeofUser: true,
        profilePic: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: "Get profile failed" });
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
};
