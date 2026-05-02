const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

// GET /api/things?page=1&limit=10&search=&categoryId=&isActive=
const getAllThings = async (req, res, next) => {
  try {
    const { search, categoryId, isActive } = req.query;

    const where = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(categoryId && { categoryId: Number(categoryId) }),
      ...(isActive !== undefined && { isActive: isActive === "true" }),
    };

    const pagination = new Pagination({
      page: req.query.page,
      limit: req.query.limit,
    });

    const [things, total] = await Promise.all([
      prisma.thing.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              parent: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prisma.thing.count({ where }),
    ]);

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    res
      .status(200)
      .json(new ApiResponse(200, { things, pagination: pagination.getMeta() }));
  } catch (error) {
    next(error);
  }
};

// GET /api/things/:id
const getThingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const thing = await prisma.thing.findUnique({
      where: { id: Number(id) },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            parent: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!thing) throw new ApiError(404, "Thing not found");

    res.status(200).json(new ApiResponse(200, { thing }));
  } catch (error) {
    next(error);
  }
};

// POST /api/things
const createThing = async (req, res, next) => {
  try {
    const { name, address, openedAt, closedAt, desc, image, days, categoryId } =
      req.body;

    if (!name || !categoryId) {
      throw new ApiError(400, "name and categoryId are required");
    }

    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) },
    });
    if (!category) throw new ApiError(404, "Category not found");

    const thing = await prisma.thing.create({
      data: {
        name,
        address,
        openedAt,
        closedAt,
        desc,
        image,
        days, // ✅ fixed — was missing before
        categoryId: Number(categoryId),
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    res
      .status(201)
      .json(new ApiResponse(201, { thing }, "Thing created successfully"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/things/:id
const updateThing = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      address,
      openedAt,
      closedAt,
      desc,
      image,
      days,
      categoryId,
      isActive,
    } = req.body;

    const existing = await prisma.thing.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Thing not found");

    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: Number(categoryId) },
      });
      if (!category) throw new ApiError(404, "Category not found");
    }

    const thing = await prisma.thing.update({
      where: { id: Number(id) },
      data: {
        ...(name !== undefined && { name }),
        ...(address !== undefined && { address }),
        ...(openedAt !== undefined && { openedAt }),
        ...(closedAt !== undefined && { closedAt }),
        ...(desc !== undefined && { desc }),
        ...(image !== undefined && { image }),
        ...(days !== undefined && { days }),
        ...(categoryId !== undefined && { categoryId: Number(categoryId) }),
        ...(isActive !== undefined && { isActive }),
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    res
      .status(200)
      .json(new ApiResponse(200, { thing }, "Thing updated successfully"));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/things/:id
const deleteThing = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.thing.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Thing not found");

    await prisma.thing.delete({ where: { id: Number(id) } });

    res
      .status(200)
      .json(new ApiResponse(200, null, "Thing deleted successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllThings,
  getThingById,
  createThing,
  updateThing,
  deleteThing,
};
