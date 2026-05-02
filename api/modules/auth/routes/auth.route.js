const router = require("express").Router();
const {
  register,
  login,
  logout,
  getProfile,
  forgotPassword,
  verifyOTP,
  resetPassword,
  changePassword,
} = require("../controllers/auth.controller");
const { authenticate } = require("../../../middlewares/auth.middleware");

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *               - phoneNumber
 *               - role
 *             properties:
 *               username:
 *                 type: string
 *                 example: john_doe
 *               password:
 *                 type: string
 *                 format: password
 *                 example: secret123
 *               phoneNumber:
 *                 type: string
 *                 example: "01012345678"
 *               typeofUser:
 *                 type: string
 *                 example: NORMAL
 *               role:
 *                 type: string
 *                 enum: [USER, SERVICE_PROVIDER]
 *                 example: USER
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     username:
 *                       type: string
 *                       example: john_doe
 *                     phoneNumber:
 *                       type: string
 *                       example: "01012345678"
 *                     typeofUser:
 *                       type: string
 *                       example: NORMAL
 *                     role:
 *                       type: string
 *                       enum: [USER, SERVICE_PROVIDER]
 *                       example: USER
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Validation error or duplicate field (username or phoneNumber)
 *       500:
 *         description: Registration failed
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login with phone number and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *               - password
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "01012345678"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: secret123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     username:
 *                       type: string
 *                       example: john_doe
 *                     phoneNumber:
 *                       type: string
 *                       example: "01012345678"
 *                     role:
 *                       type: string
 *                       example: USER
 *                     typeofUser:
 *                       type: string
 *                       example: NORMAL
 *                     serviceProvider:
 *                       type: object
 *                       nullable: true
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: phoneNumber and password are required
 *       401:
 *         description: Wrong password
 *       404:
 *         description: User not found
 *       500:
 *         description: Login failed
 */
router.post("/login", login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout user (clears cookie)
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       500:
 *         description: Logout failed
 */
router.post("/logout", logout);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Get authenticated user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile returned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     username:
 *                       type: string
 *                       example: john_doe
 *                     phoneNumber:
 *                       type: string
 *                       example: "01012345678"
 *                     whatsAppNumber:
 *                       type: string
 *                       nullable: true
 *                       example: "01012345678"
 *                     address:
 *                       type: string
 *                       nullable: true
 *                       example: "Cairo, Egypt"
 *                     typeofUser:
 *                       type: string
 *                       nullable: true
 *                       example: NORMAL
 *                     profilePic:
 *                       type: string
 *                       nullable: true
 *                       example: "https://..."
 *                     role:
 *                       type: string
 *                       example: USER
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized - token missing or invalid
 *       404:
 *         description: User not found
 *       500:
 *         description: Get profile failed
 */
router.get("/profile", authenticate, getProfile);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Step 1 — Send OTP to phone number
 *     description: |
 *       Sends a 6-digit OTP via SMS to the registered phone number.
 *       Always returns 200 even if the number is not found (prevents phone enumeration).
 *       Throttled to 1 OTP per 2 minutes per user.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "01012345678"
 *     responses:
 *       200:
 *         description: OTP sent (or silently skipped if number not found)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "If this number is registered, an OTP has been sent."
 *       400:
 *         description: phoneNumber is required
 *       429:
 *         description: Too many OTP requests — wait 2 minutes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Wait 2 minutes before requesting another OTP."
 *       500:
 *         description: Server error
 */
router.post("/forgot-password", forgotPassword);

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Step 2 — Verify OTP and get reset token
 *     description: |
 *       Verifies the 6-digit OTP sent to the user's phone.
 *       Brute-force protected: 5 failed attempts triggers a 15-minute lockout.
 *       On success returns a short-lived `resetToken` (valid for 5 minutes).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *               - otp
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 example: "01012345678"
 *               otp:
 *                 type: string
 *                 minLength: 6
 *                 maxLength: 6
 *                 example: "482910"
 *     responses:
 *       200:
 *         description: OTP verified — resetToken returned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "OTP verified."
 *                 resetToken:
 *                   type: string
 *                   description: Short-lived JWT (5 min) used only for password reset
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Missing fields, invalid OTP format, or wrong/expired OTP
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid or expired OTP"
 *       429:
 *         description: Too many failed attempts — locked out for 15 minutes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Too many failed attempts. Try again in 15 minutes."
 *       500:
 *         description: Server error
 */
router.post("/verify-otp", verifyOTP);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Step 3 — Reset password using reset token
 *     description: |
 *       Resets the user's password using the `resetToken` from the verify-otp step.
 *       The reset token is a purpose-locked JWT valid for only 5 minutes.
 *       Password must be at least 6 characters.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resetToken
 *               - newPassword
 *             properties:
 *               resetToken:
 *                 type: string
 *                 description: The JWT returned from /verify-otp
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: newSecret123
 *     responses:
 *       200:
 *         description: Password reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Password reset successfully."
 *       400:
 *         description: Missing fields or password too short
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Password must be at least 6 characters"
 *       401:
 *         description: Reset token is invalid, expired, or wrong purpose
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Reset token is invalid or expired"
 *       500:
 *         description: Server error
 */
router.post("/reset-password", resetPassword);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     summary: Change password for authenticated user
 *     description: |
 *       Allows a logged-in user to change their password by providing
 *       their current password and a new one.
 *       Requires a valid Bearer token.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *                 example: secret123
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: newSecret456
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Password changed successfully."
 *       400:
 *         description: Missing fields, password too short, or same as current
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "New password must differ from the current password"
 *       401:
 *         description: Unauthorized — token missing/invalid OR current password is wrong
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Current password is incorrect"
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.post("/change-password", authenticate, changePassword);

module.exports = router;
