const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

// ── helpers ───────────────────────────────────────────────────────────────────
const REVIEW_SELECT = {
  id: true,
  rating: true,
  desc: true,
  image: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      username: true,
      profilePic: true,
      phoneNumber: true,
      whatsAppNumber: true,
    },
  },
  thing: {
    select: {
      id: true,
      name: true,
      address: true,
      desc: true,
      image: true,
      days: true,
      openedAt: true,
      closedAt: true,
    },
  },
  serviceProvider: {
    select: {
      id: true,
      name: true,
      status: true,
      phoneNumber: true,
      whatsPhoneNumber: true,
      desc: true,
      age: true,
      profilePic: true,
      days: true,
      openedAt: true,
      closedAt: true,
    },
  },
};

/**
 * GET /api/reviews?thingId=&serviceProviderId=&userId=&page=&limit=
 */
const getAllReviews = async (req, res, next) => {
  try {
    const { thingId, serviceProviderId, userId } = req.query;

    const where = {
      ...(thingId && { thingId: Number(thingId) }),
      ...(serviceProviderId && {
        serviceProviderId: Number(serviceProviderId),
      }),
      ...(userId && { userId: Number(userId) }),
    };

    const pagination = new Pagination({
      page: req.query.page,
      limit: req.query.limit,
    });

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        select: REVIEW_SELECT,
      }),
      prisma.review.count({ where }),
    ]);

    // avg rating per target
    let avgRating = null;
    if (thingId || serviceProviderId) {
      const agg = await prisma.review.aggregate({
        where,
        _avg: { rating: true },
        _count: { rating: true },
      });
      avgRating = {
        avg: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : null,
        count: agg._count.rating,
      };
    }

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    res.status(200).json(
      new ApiResponse(200, {
        reviews,
        avgRating,
        pagination: pagination.getMeta(),
      }),
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/:id
 */
const getReviewById = async (req, res, next) => {
  try {
    const review = await prisma.review.findUnique({
      where: { id: Number(req.params.id) },
      select: REVIEW_SELECT,
    });
    if (!review) throw new ApiError(404, "Review not found");
    res.status(200).json(new ApiResponse(200, { review }));
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/reviews
 * Body: { rating, desc?, image?, thingId?, serviceProviderId? }
 * Auth required — any logged-in user
 */
const createReview = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { rating, desc, image, thingId, serviceProviderId } = req.body;

    if (!rating || rating < 1 || rating > 5)
      throw new ApiError(400, "Rating must be between 1 and 5");

    if (!thingId && !serviceProviderId)
      throw new ApiError(
        400,
        "A review must target either a thing or a service provider",
      );

    if (thingId && serviceProviderId)
      throw new ApiError(
        400,
        "A review can only target one of thing or serviceProvider",
      );

    // check target exists
    if (thingId) {
      const thing = await prisma.thing.findUnique({
        where: { id: Number(thingId) },
      });
      if (!thing) throw new ApiError(404, "Thing not found");
    }
    if (serviceProviderId) {
      const sp = await prisma.serviceProvider.findUnique({
        where: { id: Number(serviceProviderId) },
      });
      if (!sp) throw new ApiError(404, "Service provider not found");
    }

    // one review per user per target
    const existing = await prisma.review.findFirst({
      where: {
        userId,
        ...(thingId && { thingId: Number(thingId) }),
        ...(serviceProviderId && {
          serviceProviderId: Number(serviceProviderId),
        }),
      },
    });
    if (existing) throw new ApiError(409, "You have already reviewed this");

    const review = await prisma.review.create({
      data: {
        rating: Number(rating),
        desc,
        image,
        userId,
        ...(thingId && { thingId: Number(thingId) }),
        ...(serviceProviderId && {
          serviceProviderId: Number(serviceProviderId),
        }),
      },
      select: REVIEW_SELECT,
    });

    res
      .status(201)
      .json(new ApiResponse(201, { review }, "Review created successfully"));
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/reviews/:id
 * Only the review owner or admin can update
 */
const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === "ADMIN";

    const existing = await prisma.review.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Review not found");

    if (!isAdmin && existing.userId !== userId)
      throw new ApiError(403, "Not authorized to update this review");

    const { rating, desc, image } = req.body;

    if (rating && (rating < 1 || rating > 5))
      throw new ApiError(400, "Rating must be between 1 and 5");

    const review = await prisma.review.update({
      where: { id: Number(id) },
      data: {
        ...(rating !== undefined && { rating: Number(rating) }),
        ...(desc !== undefined && { desc }),
        ...(image !== undefined && { image }),
      },
      select: REVIEW_SELECT,
    });

    res
      .status(200)
      .json(new ApiResponse(200, { review }, "Review updated successfully"));
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reviews/:id
 * Owner or admin
 */
const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === "ADMIN";

    const existing = await prisma.review.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Review not found");

    if (!isAdmin && existing.userId !== userId)
      throw new ApiError(403, "Not authorized to delete this review");

    await prisma.review.delete({ where: { id: Number(id) } });

    res
      .status(200)
      .json(new ApiResponse(200, null, "Review deleted successfully"));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/average?thingId=&serviceProviderId=
 */
const getAverageRating = async (req, res, next) => {
  try {
    const { thingId, serviceProviderId } = req.query;

    if (!thingId && !serviceProviderId)
      throw new ApiError(
        400,
        "Provide either thingId or serviceProviderId as a query param",
      );

    if (thingId && serviceProviderId)
      throw new ApiError(
        400,
        "Provide only one of thingId or serviceProviderId, not both",
      );

    const where = {
      ...(thingId && { thingId: Number(thingId) }),
      ...(serviceProviderId && {
        serviceProviderId: Number(serviceProviderId),
      }),
    };

    // check target exists
    if (thingId) {
      const thing = await prisma.thing.findUnique({
        where: { id: Number(thingId) },
        select: { id: true, name: true },
      });
      if (!thing) throw new ApiError(404, "Thing not found");
    }

    if (serviceProviderId) {
      const sp = await prisma.serviceProvider.findUnique({
        where: { id: Number(serviceProviderId) },
        select: { id: true, name: true },
      });
      if (!sp) throw new ApiError(404, "Service provider not found");
    }

    const agg = await prisma.review.aggregate({
      where,
      _avg: { rating: true },
      _count: { rating: true },
      _min: { rating: true },
      _max: { rating: true },
    });

    // breakdown: how many reviews per star (1–5)
    const breakdown = await prisma.review.groupBy({
      by: ["rating"],
      where,
      _count: { rating: true },
      orderBy: { rating: "asc" },
    });

    const starBreakdown = [1, 2, 3, 4, 5].reduce((acc, star) => {
      const found = breakdown.find((b) => b.rating === star);
      acc[star] = found ? found._count.rating : 0;
      return acc;
    }, {});

    res.status(200).json(
      new ApiResponse(200, {
        targetType: thingId ? "thing" : "serviceProvider",
        targetId: Number(thingId || serviceProviderId),
        average: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : null,
        totalReviews: agg._count.rating,
        minRating: agg._min.rating,
        maxRating: agg._max.rating,
        starBreakdown,
      }),
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
  getAverageRating,
};
