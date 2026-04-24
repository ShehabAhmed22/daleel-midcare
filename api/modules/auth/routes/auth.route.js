const router = require("express").Router();
const {
  register,
  login,
  logout,
  getProfile,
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
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9sdasd...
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
 * /api/auth/change-password:
 *   patch:
 *     summary: Change authenticated user password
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
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 format: password
 *                 example: secret123
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 example: newSecret456
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: oldPassword and newPassword are required
 *       401:
 *         description: Old password is incorrect
 *       500:
 *         description: Change password failed
 */
router.patch("/change-password", authenticate, changePassword);

module.exports = router;
