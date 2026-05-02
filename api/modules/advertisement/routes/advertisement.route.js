const router = require("express").Router();

const {
  getAllAdvertisements,
  getAdvertisementById,
  createAdvertisement,
  updateAdvertisement,
  deleteAdvertisement,
} = require("../controllers/advertisement.controller");

const {
  authenticate,
  authorize,
} = require("../../../middlewares/auth.middleware");

/**
 * @swagger
 * tags:
 *   name: Advertisements
 *   description: Advertisement management APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Advertisement:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         title:
 *           type: string
 *           example: "Summer Sale"
 *         desc:
 *           type: string
 *           nullable: true
 *           example: "Up to 50% off on all services"
 *         image:
 *           type: string
 *           nullable: true
 *           example: "https://cdn.example.com/ads/summer.jpg"
 *         isActive:
 *           type: boolean
 *           example: true
 *         thingId:
 *           type: integer
 *           nullable: true
 *           example: 3
 *         serviceProviderId:
 *           type: integer
 *           nullable: true
 *           example: null
 *         thing:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:   { type: integer }
 *             name: { type: string }
 *             image: { type: string, nullable: true }
 *             address: { type: string, nullable: true }
 *         serviceProvider:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:          { type: integer }
 *             name:        { type: string }
 *             profilePic:  { type: string, nullable: true }
 *             phoneNumber: { type: string }
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     AdvertisementInput:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *           example: "Summer Sale"
 *         desc:
 *           type: string
 *           nullable: true
 *           example: "Up to 50% off"
 *         image:
 *           type: string
 *           nullable: true
 *           example: "https://cdn.example.com/ads/summer.jpg"
 *         isActive:
 *           type: boolean
 *           default: true
 *         thingId:
 *           type: integer
 *           nullable: true
 *           description: Link to a Thing (optional). Pass null to unlink.
 *           example: 3
 *         serviceProviderId:
 *           type: integer
 *           nullable: true
 *           description: Link to a ServiceProvider (optional). Pass null to unlink.
 *           example: null
 */

/**
 * @swagger
 * /api/advertisements:
 *   get:
 *     summary: Get all advertisements
 *     tags: [Advertisements]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search in title and description
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *         description: Filter by active status
 *       - in: query
 *         name: thingId
 *         schema: { type: integer }
 *         description: Filter by linked Thing ID
 *       - in: query
 *         name: serviceProviderId
 *         schema: { type: integer }
 *         description: Filter by linked ServiceProvider ID
 *     responses:
 *       200:
 *         description: Paginated list of advertisements
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 data:
 *                   type: object
 *                   properties:
 *                     advertisements:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Advertisement'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:       { type: integer }
 *                         limit:      { type: integer }
 *                         total:      { type: integer }
 *                         totalPages: { type: integer }
 */
router.get("/", getAllAdvertisements);

/**
 * @swagger
 * /api/advertisements/{id}:
 *   get:
 *     summary: Get advertisement by ID
 *     tags: [Advertisements]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Advertisement ID
 *     responses:
 *       200:
 *         description: Advertisement data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 data:
 *                   type: object
 *                   properties:
 *                     advertisement:
 *                       $ref: '#/components/schemas/Advertisement'
 *       404:
 *         description: Advertisement not found
 */
router.get("/:id", getAdvertisementById);

/**
 * @swagger
 * /api/advertisements:
 *   post:
 *     summary: Create a new advertisement
 *     tags: [Advertisements]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdvertisementInput'
 *           examples:
 *             linked_to_thing:
 *               summary: Linked to a Thing
 *               value:
 *                 title: "Cairo Hospital Promo"
 *                 desc: "Free checkup this weekend"
 *                 image: "https://cdn.example.com/promo.jpg"
 *                 thingId: 5
 *             linked_to_provider:
 *               summary: Linked to a Service Provider
 *               value:
 *                 title: "Dr. Ahmed Special Offer"
 *                 serviceProviderId: 12
 *             standalone:
 *               summary: Standalone ad (no link)
 *               value:
 *                 title: "General Awareness Campaign"
 *                 desc: "Stay healthy this season"
 *     responses:
 *       201:
 *         description: Advertisement created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 201 }
 *                 data:
 *                   type: object
 *                   properties:
 *                     advertisement:
 *                       $ref: '#/components/schemas/Advertisement'
 *                 message: { type: string, example: "Advertisement created successfully" }
 *       400:
 *         description: Title is required
 *       404:
 *         description: Thing or ServiceProvider not found
 */
router.post("/", authenticate, authorize("ADMIN"), createAdvertisement);

/**
 * @swagger
 * /api/advertisements/{id}:
 *   put:
 *     summary: Update an advertisement
 *     tags: [Advertisements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Advertisement ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdvertisementInput'
 *           examples:
 *             update_title:
 *               summary: Update title only
 *               value:
 *                 title: "Updated Title"
 *             unlink_thing:
 *               summary: Unlink from Thing
 *               value:
 *                 thingId: null
 *             link_to_provider:
 *               summary: Link to a ServiceProvider
 *               value:
 *                 serviceProviderId: 7
 *             deactivate:
 *               summary: Deactivate ad
 *               value:
 *                 isActive: false
 *     responses:
 *       200:
 *         description: Advertisement updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 data:
 *                   type: object
 *                   properties:
 *                     advertisement:
 *                       $ref: '#/components/schemas/Advertisement'
 *                 message: { type: string, example: "Advertisement updated successfully" }
 *       404:
 *         description: Advertisement / Thing / ServiceProvider not found
 */
router.put("/:id", authenticate, authorize("ADMIN"), updateAdvertisement);

/**
 * @swagger
 * /api/advertisements/{id}:
 *   delete:
 *     summary: Delete an advertisement
 *     tags: [Advertisements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Advertisement ID
 *     responses:
 *       200:
 *         description: Advertisement deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode: { type: integer, example: 200 }
 *                 message: { type: string, example: "Advertisement deleted successfully" }
 *       404:
 *         description: Advertisement not found
 */
router.delete("/:id", authenticate, authorize("ADMIN"), deleteAdvertisement);

module.exports = router;
