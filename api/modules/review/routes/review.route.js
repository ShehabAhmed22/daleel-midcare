const router = require("express").Router();
const {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
  getAverageRating,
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

/**
 * @swagger
 * /api/reviews/average:
 *   get:
 *     summary: Get average rating for a Thing or Service Provider
 *     description: |
 *       Returns the average rating, total review count, min/max rating,
 *       and a per-star breakdown (1–5) for the given target.
 *       Provide **either** `thingId` or `serviceProviderId`, not both.
 *     tags: [Reviews]
 *     parameters:
 *       - in: query
 *         name: thingId
 *         schema:
 *           type: integer
 *         description: ID of the thing to aggregate (mutually exclusive with serviceProviderId)
 *         example: 3
 *       - in: query
 *         name: serviceProviderId
 *         schema:
 *           type: integer
 *         description: ID of the service provider to aggregate (mutually exclusive with thingId)
 *         example: 7
 *     responses:
 *       200:
 *         description: Aggregated rating data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 targetType:
 *                   type: string
 *                   enum: [thing, serviceProvider]
 *                   example: serviceProvider
 *                 targetId:
 *                   type: integer
 *                   example: 7
 *                 average:
 *                   type: number
 *                   nullable: true
 *                   description: Average rating rounded to 1 decimal (null if no reviews)
 *                   example: 4.3
 *                 totalReviews:
 *                   type: integer
 *                   example: 28
 *                 minRating:
 *                   type: integer
 *                   nullable: true
 *                   example: 2
 *                 maxRating:
 *                   type: integer
 *                   nullable: true
 *                   example: 5
 *                 starBreakdown:
 *                   type: object
 *                   description: Count of reviews per star value
 *                   properties:
 *                     1: { type: integer, example: 1 }
 *                     2: { type: integer, example: 2 }
 *                     3: { type: integer, example: 4 }
 *                     4: { type: integer, example: 9 }
 *                     5: { type: integer, example: 12 }
 *       400:
 *         description: Missing or conflicting query params
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Provide either thingId or serviceProviderId as a query param"
 *       404:
 *         description: Thing or Service Provider not found
 */
router.get("/average", getAverageRating);

module.exports = router;
