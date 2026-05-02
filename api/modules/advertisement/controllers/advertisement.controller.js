const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

// ─── shared include ────────────────────────────────────────────────────────────
const adInclude = {
  thing: {
    select: {
      id: true,
      name: true,
      address: true,
      openedAt: true,
      closedAt: true,
      desc: true,
      image: true,
      days: true,
      isActive: true,
      createdAt: true,
    },
  },
  serviceProvider: {
    select: {
      id: true,
      name: true,
      status: true,
      isActive: true,
      phoneNumber: true,
      whatsPhoneNumber: true,
      age: true,
      address: true,
      profilePic: true,
      days: true,
      openedAt: true,
      closedAt: true,
      createdAt: true,
    },
  },
};

/**
 * GET /api/advertisements
 * Query params: page, limit, search, isActive, thingId, serviceProviderId
 */
const getAllAdvertisements = async (req, res, next) => {
  try {
    const { search, isActive, thingId, serviceProviderId } = req.query;

    const where = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { desc: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(isActive !== undefined && { isActive: isActive === "true" }),
      ...(thingId && { thingId: Number(thingId) }),
      ...(serviceProviderId && {
        serviceProviderId: Number(serviceProviderId),
      }),
    };

    const pagination = new Pagination({
      page: req.query.page,
      limit: req.query.limit,
    });

    const [advertisements, total] = await Promise.all([
      prisma.advertisement.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        include: adInclude,
      }),
      prisma.advertisement.count({ where }),
    ]);

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    res.status(200).json(
      new ApiResponse(200, {
        advertisements,
        pagination: pagination.getMeta(),
      }),
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/advertisements/:id
 */
const getAdvertisementById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const advertisement = await prisma.advertisement.findUnique({
      where: { id: Number(id) },
      include: adInclude,
    });

    if (!advertisement) throw new ApiError(404, "Advertisement not found");

    res.status(200).json(new ApiResponse(200, { advertisement }));
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/advertisements
 * Body: { title, desc?, image?, isActive?, thingId?, serviceProviderId? }
 */
const createAdvertisement = async (req, res, next) => {
  try {
    const { title, desc, image, isActive, thingId, serviceProviderId } =
      req.body;

    if (!title) throw new ApiError(400, "Title is required");

    // Validate optional relations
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

    const advertisement = await prisma.advertisement.create({
      data: {
        title,
        desc,
        image,
        ...(isActive !== undefined && { isActive }),
        ...(thingId && { thingId: Number(thingId) }),
        ...(serviceProviderId && {
          serviceProviderId: Number(serviceProviderId),
        }),
      },
      include: adInclude,
    });

    res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { advertisement },
          "Advertisement created successfully",
        ),
      );
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/advertisements/:id
 * Body: any subset of { title, desc, image, isActive, thingId, serviceProviderId }
 * Pass thingId: null or serviceProviderId: null to unlink
 */
const updateAdvertisement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, desc, image, isActive, thingId, serviceProviderId } =
      req.body;

    const existing = await prisma.advertisement.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Advertisement not found");

    // Validate optional relations if provided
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

    const advertisement = await prisma.advertisement.update({
      where: { id: Number(id) },
      data: {
        ...(title !== undefined && { title }),
        ...(desc !== undefined && { desc }),
        ...(image !== undefined && { image }),
        ...(isActive !== undefined && { isActive }),
        ...(thingId !== undefined && {
          thingId: thingId ? Number(thingId) : null,
        }),
        ...(serviceProviderId !== undefined && {
          serviceProviderId: serviceProviderId
            ? Number(serviceProviderId)
            : null,
        }),
      },
      include: adInclude,
    });

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { advertisement },
          "Advertisement updated successfully",
        ),
      );
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/advertisements/:id
 */
const deleteAdvertisement = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.advertisement.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Advertisement not found");

    await prisma.advertisement.delete({ where: { id: Number(id) } });

    res
      .status(200)
      .json(new ApiResponse(200, null, "Advertisement deleted successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllAdvertisements,
  getAdvertisementById,
  createAdvertisement,
  updateAdvertisement,
  deleteAdvertisement,
};
