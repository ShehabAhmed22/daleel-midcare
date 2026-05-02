const router = require("express").Router();
const {
  getAllThings,
  getThingById,
  createThing,
  updateThing,
  deleteThing,
} = require("../controllers/thing.controller");
const {
  authenticate,
  authorize,
} = require("../../../middlewares/auth.middleware");

/**
 * @swagger
 * tags:
 *   name: Things
 */

/**
 * @swagger
 * /api/things:
 *   get:
 *     summary: Get all things
 *     tags: [Things]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: library
 *         description: Search by name or address
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *           example: 2
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: [true, false]
 *           example: "true"
 *     responses:
 *       200:
 *         description: List of things
 */
router.get("/", getAllThings);

/**
 * @swagger
 * /api/things/{id}:
 *   get:
 *     summary: Get thing by id
 *     tags: [Things]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Thing found
 *       404:
 *         description: Thing not found
 */
router.get("/:id", getThingById);

/**
 * @swagger
 * /api/things:
 *   post:
 *     summary: Create thing (Admin only)
 *     tags: [Things]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - categoryId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Cairo National Library
 *               categoryId:
 *                 type: integer
 *                 example: 3
 *               address:
 *                 type: string
 *                 example: Corniche El Nil, Cairo
 *               openedAt:
 *                 type: string
 *                 example: "09:00"
 *               closedAt:
 *                 type: string
 *                 example: "17:00"
 *               desc:
 *                 type: string
 *                 example: The biggest library in Cairo
 *               image:
 *                 type: string
 *                 example: https://example.com/library.jpg
 *     responses:
 *       201:
 *         description: Thing created successfully
 *       400:
 *         description: name and categoryId are required
 *       404:
 *         description: Category not found
 */
router.post("/", authenticate, authorize("ADMIN"), createThing);

/**
 * @swagger
 * /api/things/{id}:
 *   put:
 *     summary: Update thing (Admin only)
 *     tags: [Things]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Cairo National Library
 *               categoryId:
 *                 type: integer
 *                 example: 3
 *               address:
 *                 type: string
 *                 example: Corniche El Nil, Cairo
 *               openedAt:
 *                 type: string
 *                 example: "08:00"
 *               closedAt:
 *                 type: string
 *                 example: "18:00"
 *               desc:
 *                 type: string
 *                 example: Updated description
 *               image:
 *                 type: string
 *                 example: https://example.com/new.jpg
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Thing updated successfully
 *       404:
 *         description: Thing not found or Category not found
 */
router.put("/:id", authenticate, authorize("ADMIN"), updateThing);

/**
 * @swagger
 * /api/things/{id}:
 *   delete:
 *     summary: Delete thing (Admin only)
 *     tags: [Things]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Thing deleted successfully
 *       404:
 *         description: Thing not found
 */
router.delete("/:id", authenticate, authorize("ADMIN"), deleteThing);

module.exports = router;
