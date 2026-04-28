const router = require("express").Router();
const {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
} = require("../controllers/review.controller");
const {
  authenticate,
  authorize,
} = require("../../../middlewares/auth.middleware");

/**
 * @swagger
 * tags:
 *   name: Reviews
 *   description: Reviews for Things and Service Providers
 */

/**
 * @swagger
 * /api/reviews:
 *   get:
 *     summary: Get all reviews (filterable by thingId, serviceProviderId, userId)
 *     tags: [Reviews]
 *     parameters:
 *       - in: query
 *         name: thingId
 *         schema: { type: integer }
 *         description: Filter reviews for a specific thing
 *       - in: query
 *         name: serviceProviderId
 *         schema: { type: integer }
 *         description: Filter reviews for a specific service provider
 *       - in: query
 *         name: userId
 *         schema: { type: integer }
 *         description: Filter reviews by a specific user
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Paginated list of reviews with average rating
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reviews:
 *                   type: array
 *                 avgRating:
 *                   type: object
 *                   properties:
 *                     avg: { type: number }
 *                     count: { type: integer }
 *                 pagination:
 *                   type: object
 */
router.get("/", getAllReviews);

/**
 * @swagger
 * /api/reviews/{id}:
 *   get:
 *     summary: Get a single review by ID
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Review data
 *       404:
 *         description: Review not found
 */
router.get("/:id", getReviewById);

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Create a review (any authenticated user)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [rating]
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Star rating from 1 to 5
 *               desc:
 *                 type: string
 *                 description: Optional review text
 *               image:
 *                 type: string
 *                 description: Optional image URL
 *               thingId:
 *                 type: integer
 *                 description: Target thing (provide thingId OR serviceProviderId, not both)
 *               serviceProviderId:
 *                 type: integer
 *                 description: Target service provider
 *     responses:
 *       201:
 *         description: Review created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Already reviewed this target
 */
router.post("/", authenticate, createReview);

/**
 * @swagger
 * /api/reviews/{id}:
 *   put:
 *     summary: Update a review (owner or admin)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating: { type: integer, minimum: 1, maximum: 5 }
 *               desc:   { type: string }
 *               image:  { type: string }
 *     responses:
 *       200:
 *         description: Review updated
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Review not found
 */
router.put("/:id", authenticate, updateReview);

/**
 * @swagger
 * /api/reviews/{id}:
 *   delete:
 *     summary: Delete a review (owner or admin)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Review deleted
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Review not found
 */
router.delete("/:id", authenticate, deleteReview);

module.exports = router;
