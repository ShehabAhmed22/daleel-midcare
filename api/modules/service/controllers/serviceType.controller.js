const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

// ─────────────────────────────────────────────────────────────
// GET ALL
// GET /api/services/types?page=1&limit=10&search=&withCount=true
// ─────────────────────────────────────────────────────────────
const getAllServiceTypes = async (req, res, next) => {
  try {
    const { search, withCount } = req.query;

    const where = {
      ...(search && {
        name: {
          contains: search,
          mode: "insensitive",
        },
      }),
    };

    const pagination = new Pagination({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    const include =
      withCount === "true"
        ? { _count: { select: { serviceProviders: true } } }
        : undefined;

    const [serviceTypes, total] = await Promise.all([
      prisma.serviceType.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        ...(include && { include }),
      }),
      prisma.serviceType.count({ where }),
    ]);

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    return res.status(200).json(
      new ApiResponse(200, {
        data: serviceTypes,
        meta: pagination.getMeta(),
      }),
    );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET BY ID
// ─────────────────────────────────────────────────────────────
const getServiceTypeById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id) throw new ApiError(400, "Invalid ID");

    const serviceType = await prisma.serviceType.findUnique({
      where: { id },
      include: {
        _count: { select: { serviceProviders: true } },
      },
    });

    if (!serviceType) {
      throw new ApiError(404, "Service type not found");
    }

    return res.status(200).json(new ApiResponse(200, { data: serviceType }));
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────────────────────
const createServiceType = async (req, res, next) => {
  try {
    let { name, image } = req.body;

    // Validation
    if (!name || name.trim().length < 3) {
      throw new ApiError(400, "Name must be at least 3 characters");
    }

    name = name.trim().toLowerCase();

    // Check duplicate
    const existing = await prisma.serviceType.findFirst({
      where: { name },
    });

    if (existing) {
      throw new ApiError(409, "Service type already exists");
    }

    const serviceType = await prisma.serviceType.create({
      data: { name, image },
    });

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { data: serviceType },
          "Service type created successfully",
        ),
      );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────────────────────
const updateServiceType = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    let { name, image } = req.body;

    if (!id) throw new ApiError(400, "Invalid ID");

    const existing = await prisma.serviceType.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new ApiError(404, "Service type not found");
    }

    const data = {};

    // Handle name update
    if (name !== undefined) {
      if (name.trim().length < 3) {
        throw new ApiError(400, "Name must be at least 3 characters");
      }

      name = name.trim().toLowerCase();

      if (name !== existing.name) {
        const conflict = await prisma.serviceType.findFirst({
          where: { name },
        });

        if (conflict) {
          throw new ApiError(409, "Service type already exists");
        }
      }

      data.name = name;
    }

    // Handle image update
    if (image !== undefined) {
      data.image = image;
    }

    const updated = await prisma.serviceType.update({
      where: { id },
      data,
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { data: updated },
          "Service type updated successfully",
        ),
      );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────────────────────
const deleteServiceType = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id) throw new ApiError(400, "Invalid ID");

    const existing = await prisma.serviceType.findUnique({
      where: { id },
      include: {
        _count: { select: { serviceProviders: true } },
      },
    });

    if (!existing) {
      throw new ApiError(404, "Service type not found");
    }

    if (existing._count.serviceProviders > 0) {
      throw new ApiError(
        409,
        `Cannot delete — linked to ${existing._count.serviceProviders} provider(s)`,
      );
    }

    await prisma.serviceType.delete({ where: { id } });

    return res
      .status(200)
      .json(new ApiResponse(200, null, "Deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
module.exports = {
  getAllServiceTypes,
  getServiceTypeById,
  createServiceType,
  updateServiceType,
  deleteServiceType,
};
