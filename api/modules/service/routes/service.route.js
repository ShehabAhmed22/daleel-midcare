const router = require("express").Router();

const {
  authenticate,
  authorize,
} = require("../../../middlewares/auth.middleware");

const {
  getAllServiceTypes,
  getServiceTypeById,
  createServiceType,
  updateServiceType,
  deleteServiceType,
} = require("../controllers/serviceType.controller");

const {
  getAllServiceProviders,
  getServiceProviderById,
  getMyServiceProviders,
  createServiceProvider,
  updateServiceProvider,
  deleteServiceProvider,
  deleteMyServiceProvider,
} = require("../controllers/serviceProvider.controller");

/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Service system (types, providers, profiles, assignments)
 */

// ═══════════════════════════════════════════════
// 🔵 SERVICE TYPES
// ═══════════════════════════════════════════════

/**
 * @swagger
 * /api/services/types:
 *   get:
 *     summary: Get all service types
 *     tags: [Services]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string, example: plumbing }
 *       - in: query
 *         name: withCount
 *         schema: { type: string, enum: [true, false], example: "true" }
 *     responses:
 *       200:
 *         description: List of service types
 */
router.get("/types", getAllServiceTypes);

/**
 * @swagger
 * /api/services/types/{id}:
 *   get:
 *     summary: Get service type by id
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Service type found
 *       404:
 *         description: Service type not found
 */
router.get("/types/:id", getServiceTypeById);

/**
 * @swagger
 * /api/services/types:
 *   post:
 *     summary: Create service type (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Plumbing
 *               image:
 *                 type: string
 *                 example: https://example.com/plumbing.png
 *     responses:
 *       201:
 *         description: Service type created
 *       400:
 *         description: Name too short
 *       409:
 *         description: Already exists
 */
router.post("/types", authenticate, authorize("ADMIN"), createServiceType);

/**
 * @swagger
 * /api/services/types/{id}:
 *   put:
 *     summary: Update service type (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Electrical
 *               image:
 *                 type: string
 *                 example: https://example.com/electrical.png
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: Service type not found
 *       409:
 *         description: Name already taken
 */
router.put("/types/:id", authenticate, authorize("ADMIN"), updateServiceType);

/**
 * @swagger
 * /api/services/types/{id}:
 *   delete:
 *     summary: Delete service type (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: Service type not found
 *       409:
 *         description: Linked to existing providers
 */
router.delete(
  "/types/:id",
  authenticate,
  authorize("ADMIN"),
  deleteServiceType,
);

// ═══════════════════════════════════════════════
// 🟢 SERVICE PROVIDERS
// ═══════════════════════════════════════════════

/**
 * @swagger
 * /api/services/providers:
 *   get:
 *     summary: Get all service providers
 *     tags: [Services]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string, example: Ahmed }
 *       - in: query
 *         name: categoryId
 *         schema: { type: integer, example: 2 }
 *       - in: query
 *         name: serviceTypeId
 *         schema: { type: integer, example: 3 }
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, ACCEPTED, REJECTED]
 *           example: ACCEPTED
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: [true, false]
 *           example: "true"
 *     responses:
 *       200:
 *         description: List of service providers
 */
router.get("/providers", getAllServiceProviders);

/**
 * @swagger
 * /api/services/providers/my:
 *   get:
 *     summary: Get all my providers (logged-in user)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *     responses:
 *       200:
 *         description: List of user's own providers
 *       401:
 *         description: Unauthorized
 */
// ⚠️ IMPORTANT: /my must be BEFORE /:id so Express doesn't treat "my" as an id
router.get("/providers/my", authenticate, getMyServiceProviders);

/**
 * @swagger
 * /api/services/providers/{id}:
 *   get:
 *     summary: Get service provider by id
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Provider found
 *       404:
 *         description: Provider not found
 */
router.get("/providers/:id", getServiceProviderById);

/**
 * @swagger
 * /api/services/providers:
 *   post:
 *     summary: Create a service provider (authenticated user — unlimited)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, serviceTypeId, categoryId, phoneNumber]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ahmed Plumbing
 *               serviceTypeId:
 *                 type: integer
 *                 example: 2
 *               categoryId:
 *                 type: integer
 *                 example: 1
 *               phoneNumber:
 *                 type: string
 *                 example: "01098765432"
 *               whatsPhoneNumber:
 *                 type: string
 *                 example: "01098765432"
 *               age:
 *                 type: integer
 *                 example: 35
 *               address:
 *                 type: string
 *                 example: Cairo, Egypt
 *               profilePic:
 *                 type: string
 *                 example: https://example.com/pic.jpg
 *               days:
 *                 type: string
 *                 description: Comma-separated working days (Sat,Sun,Mon,Tue,Wed,Thu,Fri)
 *                 example: "Sat,Sun,Mon,Tue,Wed"
 *               openedAt:
 *                 type: string
 *                 description: Opening time in HH:mm format
 *                 example: "09:00"
 *               closedAt:
 *                 type: string
 *                 description: Closing time in HH:mm format
 *                 example: "18:00"
 *     responses:
 *       201:
 *         description: Provider created (pending review)
 *       400:
 *         description: Missing required fields
 *       409:
 *         description: Phone number already taken
 */
router.post("/providers", authenticate, createServiceProvider);

/**
 * @swagger
 * /api/services/providers/{id}:
 *   put:
 *     summary: Update service provider (Owner or Admin)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ahmed Electrical
 *               serviceTypeId:
 *                 type: integer
 *                 example: 3
 *               categoryId:
 *                 type: integer
 *                 example: 2
 *               phoneNumber:
 *                 type: string
 *                 example: "01098765432"
 *               whatsPhoneNumber:
 *                 type: string
 *                 example: "01098765432"
 *               age:
 *                 type: integer
 *                 example: 36
 *               address:
 *                 type: string
 *                 example: Alexandria, Egypt
 *               profilePic:
 *                 type: string
 *                 example: https://example.com/new.jpg
 *               days:
 *                 type: string
 *                 description: Comma-separated working days (Sat,Sun,Mon,Tue,Wed,Thu,Fri)
 *                 example: "Mon,Tue,Wed,Thu"
 *               openedAt:
 *                 type: string
 *                 description: Opening time in HH:mm format
 *                 example: "08:00"
 *               closedAt:
 *                 type: string
 *                 description: Closing time in HH:mm format
 *                 example: "17:00"
 *               status:
 *                 type: string
 *                 enum: [PENDING, ACCEPTED, REJECTED]
 *                 description: Admin only
 *                 example: ACCEPTED
 *               isActive:
 *                 type: boolean
 *                 description: Admin only
 *                 example: true
 *     responses:
 *       200:
 *         description: Updated successfully
 *       403:
 *         description: Forbidden — not your provider
 *       404:
 *         description: Provider not found
 */
router.put("/providers/:id", authenticate, updateServiceProvider);

/**
 * @swagger
 * /api/services/providers/my/{id}:
 *   delete:
 *     summary: Delete one of my providers (owner)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Provider deleted
 *       403:
 *         description: Forbidden — not your provider
 *       404:
 *         description: Provider not found
 */
router.delete("/providers/my/:id", authenticate, deleteMyServiceProvider);

/**
 * @swagger
 * /api/services/providers/{id}:
 *   delete:
 *     summary: Delete service provider (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       404:
 *         description: Provider not found
 */
router.delete(
  "/providers/:id",
  authenticate,
  authorize("ADMIN"),
  deleteServiceProvider,
);

module.exports = router;
