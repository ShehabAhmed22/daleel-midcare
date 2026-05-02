const prisma = require("../../../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const AfricasTalking = require("africastalking");

// ─────────────────────────────────────────────────────────────
// Africa's Talking SMS
// SANDBOX (free): AT_USERNAME=sandbox
// PRODUCTION:     AT_USERNAME=your_app_name
// ─────────────────────────────────────────────────────────────
const at = AfricasTalking({
  username: process.env.AT_USERNAME,
  apiKey: process.env.AT_API_KEY,
});

const sms = at.SMS;

const sendOTP = async (phoneNumber, otp) => {
  // Auto-normalize Egyptian numbers: 01012345678 → +201012345678
  let normalized = phoneNumber.trim();
  if (normalized.startsWith("01") && normalized.length === 11) {
    normalized = "+20" + normalized.slice(1);
  } else if (!normalized.startsWith("+")) {
    normalized = "+" + normalized;
  }

  const response = await sms.send({
    to: [normalized],
    message: `[Msa7ly] Your OTP is: ${otp}. Valid for 10 minutes. Do not share it.`,
  });

  const recipient = response.SMSMessageData?.Recipients?.[0];
  if (recipient && recipient.status !== "Success") {
    throw new Error(
      `SMS failed: ${recipient.status} — ${recipient.statusCode}`,
    );
  }

  return response;
};

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

const OTP_EXPIRY_MINUTES = 10;
const generateOTP = () => crypto.randomInt(100000, 999999).toString();

// ─────────────────────────────────────────────────────────────
// Register
// ─────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, password, phoneNumber, typeofUser, role } = req.body;

    if (!username || !password || !phoneNumber || !role)
      return res.status(400).json({
        error:
          "All fields are required (username, password, phoneNumber, role)",
      });

    if (!["USER", "SERVICE_PROVIDER"].includes(role))
      return res.status(400).json({
        error: "role must be either USER or SERVICE_PROVIDER",
      });

    if (await prisma.user.findUnique({ where: { username } }))
      return res.status(400).json({ error: "Username already exists" });

    if (await prisma.user.findUnique({ where: { phoneNumber } }))
      return res.status(400).json({ error: "Phone number already registered" });

    const user = await prisma.user.create({
      data: {
        username,
        password: await bcrypt.hash(password, 10),
        phoneNumber,
        typeofUser: typeofUser || "NORMAL",
        role,
      },
      select: {
        id: true,
        username: true,
        phoneNumber: true,
        typeofUser: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: "User registered successfully",
      user,
      token: generateToken(user.id),
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: "Registration failed", details: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// Login
// ─────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    if (!phoneNumber || !password)
      return res
        .status(400)
        .json({ error: "phoneNumber and password are required" });

    const user = await prisma.user.findUnique({ where: { phoneNumber } });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: "Wrong password" });

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        phoneNumber: user.phoneNumber,
        role: user.role,
        typeofUser: user.typeofUser,
        serviceProvider: user.serviceProvider ?? null,
        createdAt: user.createdAt,
      },
      token: generateToken(user.id),
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: "Login failed", details: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// Logout
// ─────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ message: "Logged out successfully" });
  } catch {
    return res.status(500).json({ error: "Logout failed" });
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
        phoneNumber: true,
        whatsAppNumber: true,
        address: true,
        typeofUser: true,
        profilePic: true,
        role: true,
        createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(200).json({ user });
  } catch (err) {
    return res
      .status(500)
      .json({ error: "Get profile failed", details: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// Forgot Password — Step 1
// ✅ Checks phone number belongs to a registered user
// ✅ Sends real OTP SMS via Africa's Talking
// ✅ Throttle: 1 OTP per 2 minutes
// ─────────────────────────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber)
      return res.status(400).json({ error: "phoneNumber is required" });

    const user = await prisma.user.findUnique({ where: { phoneNumber } });

    // Always 200 — prevents phone number enumeration
    if (!user)
      return res.status(200).json({
        message: "If this number is registered, an OTP has been sent.",
      });

    // Throttle: 1 OTP per 2 minutes
    const recentOtp = await prisma.passwordResetOTP.findFirst({
      where: {
        userId: user.id,
        used: false,
        createdAt: { gte: new Date(Date.now() - 2 * 60 * 1000) },
      },
    });

    if (recentOtp)
      return res.status(429).json({
        error: "Wait 2 minutes before requesting another OTP.",
      });

    // Invalidate all previous OTPs
    await prisma.passwordResetOTP.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true },
    });

    const otp = generateOTP();

    await prisma.passwordResetOTP.create({
      data: {
        userId: user.id,
        otpHash: await bcrypt.hash(otp, 10),
        expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
      },
    });

    await sendOTP(phoneNumber, otp);

    return res.status(200).json({
      message: "If this number is registered, an OTP has been sent.",
    });
  } catch (err) {
    console.error("forgotPassword error:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// Verify OTP — Step 2
// ✅ Brute-force protected (5 attempts → 15 min lockout)
// ✅ Returns short-lived resetToken (5 min, purpose-locked)
// ─────────────────────────────────────────────────────────────
const verifyOTP = async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp)
      return res
        .status(400)
        .json({ error: "phoneNumber and otp are required" });

    if (!/^\d{6}$/.test(otp))
      return res.status(400).json({ error: "OTP must be 6 digits" });

    const user = await prisma.user.findUnique({ where: { phoneNumber } });
    if (!user)
      return res.status(400).json({ error: "Invalid OTP or phone number" });

    const failures = await prisma.otpAttempt.count({
      where: {
        userId: user.id,
        success: false,
        createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
      },
    });

    if (failures >= 5)
      return res.status(429).json({
        error: "Too many failed attempts. Try again in 15 minutes.",
      });

    const record = await prisma.passwordResetOTP.findFirst({
      where: { userId: user.id, used: false, expiresAt: { gte: new Date() } },
      orderBy: { createdAt: "desc" },
    });

    const isValid = record && (await bcrypt.compare(otp, record.otpHash));

    await prisma.otpAttempt.create({
      data: { userId: user.id, success: !!isValid },
    });

    if (!isValid)
      return res.status(400).json({ error: "Invalid or expired OTP" });

    await prisma.passwordResetOTP.update({
      where: { id: record.id },
      data: { used: true },
    });

    const resetToken = jwt.sign(
      { userId: user.id, purpose: "password_reset" },
      process.env.JWT_SECRET,
      { expiresIn: "5m" },
    );

    return res.status(200).json({ message: "OTP verified.", resetToken });
  } catch (err) {
    console.error("verifyOTP error:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// Reset Password — Step 3
// ─────────────────────────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword)
      return res
        .status(400)
        .json({ error: "resetToken and newPassword are required" });

    if (newPassword.length < 6)
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });

    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch {
      return res
        .status(401)
        .json({ error: "Reset token is invalid or expired" });
    }

    if (decoded.purpose !== "password_reset")
      return res.status(401).json({ error: "Invalid token purpose" });

    await prisma.user.update({
      where: { id: decoded.userId },
      data: { password: await bcrypt.hash(newPassword, 10) },
    });

    return res.status(200).json({ message: "Password reset successfully." });
  } catch (err) {
    console.error("resetPassword error:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// Change Password (authenticated)
// ─────────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res
        .status(400)
        .json({ error: "currentPassword and newPassword are required" });

    if (newPassword.length < 6)
      return res
        .status(400)
        .json({ error: "New password must be at least 6 characters" });

    if (currentPassword === newPassword)
      return res
        .status(400)
        .json({ error: "New password must differ from the current password" });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!(await bcrypt.compare(currentPassword, user.password)))
      return res.status(401).json({ error: "Current password is incorrect" });

    await prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(newPassword, 10) },
    });

    return res.status(200).json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("changePassword error:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: err.message });
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
  forgotPassword,
  verifyOTP,
  resetPassword,
  changePassword,
};
