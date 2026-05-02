const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

// GET /api/categories?page=1&limit=10&search=&parentId=&isActive=
const getAllCategories = async (req, res, next) => {
  try {
    const { search, isActive, parentId } = req.query;

    const where = {
      ...(search && { name: { contains: search, mode: "insensitive" } }),
      ...(parentId !== undefined && {
        parentId: parentId === "null" ? null : Number(parentId),
      }),
    };

    const pagination = new Pagination({
      page: req.query.page,
      limit: req.query.limit,
    });

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        include: {
          parent: { select: { id: true, name: true } },
          children: { select: { id: true, name: true } },
          _count: {
            select: { children: true, things: true, serviceProviders: true },
          },
        },
      }),
      prisma.category.count({ where }),
    ]);

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    res
      .status(200)
      .json(
        new ApiResponse(200, { categories, pagination: pagination.getMeta() }),
      );
  } catch (error) {
    next(error);
  }
};

// GET /api/categories/roots — only top-level (parentId IS NULL)
const getRootCategories = async (req, res, next) => {
  try {
    const { search } = req.query;

    const where = {
      parentId: null,
      ...(search && { name: { contains: search, mode: "insensitive" } }),
    };

    const categories = await prisma.category.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        image: true,
        desc: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { children: true, things: true, serviceProviders: true },
        },
      },
    });

    res.status(200).json(new ApiResponse(200, { categories }));
  } catch (error) {
    next(error);
  }
};

// GET /api/categories/:id/expand — returns subCategories + things + serviceProviders
const expandCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const numId = Number(id);
    if (!id || isNaN(numId)) throw new ApiError(400, "Invalid category id");

    const category = await prisma.category.findUnique({
      where: { id: numId },
      select: {
        id: true,
        name: true,
        image: true,
        desc: true,
        isActive: true,
        // Sub-categories
        children: {
          select: {
            id: true,
            name: true,
            image: true,
            desc: true,
            isActive: true,
            _count: {
              select: { children: true, things: true, serviceProviders: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        // Things linked directly to this category
        things: {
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
          },
          orderBy: { createdAt: "desc" },
        },
        // Service providers linked directly to this category
        serviceProviders: {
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
            serviceType: { select: { id: true, name: true, image: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { children: true, things: true, serviceProviders: true },
        },
      },
    });

    if (!category) throw new ApiError(404, "Category not found");

    res.status(200).json(new ApiResponse(200, { category }));
  } catch (error) {
    next(error);
  }
};

// GET /api/categories/:id
const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id: Number(id) },
      include: {
        parent: { select: { id: true, name: true } },
        children: { select: { id: true, name: true } },
        _count: {
          select: { children: true, things: true, serviceProviders: true },
        },
      },
    });

    if (!category) throw new ApiError(404, "Category not found");

    res.status(200).json(new ApiResponse(200, { category }));
  } catch (error) {
    next(error);
  }
};

// POST /api/categories
const createCategory = async (req, res, next) => {
  try {
    const { name, image, desc, parentId } = req.body;

    if (!name) throw new ApiError(400, "Category name is required");

    const existing = await prisma.category.findFirst({ where: { name } });
    if (existing) throw new ApiError(409, "Category name already exists");

    if (parentId) {
      const parent = await prisma.category.findUnique({
        where: { id: Number(parentId) },
      });
      if (!parent) throw new ApiError(404, "Parent category not found");
    }

    const category = await prisma.category.create({
      data: {
        name,
        image,
        desc,
        ...(parentId && { parentId: Number(parentId) }),
      },
      include: {
        parent: { select: { id: true, name: true } },
      },
    });

    res
      .status(201)
      .json(
        new ApiResponse(201, { category }, "Category created successfully"),
      );
  } catch (error) {
    next(error);
  }
};

// PUT /api/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, image, desc, isActive, parentId } = req.body;

    const existing = await prisma.category.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "Category not found");

    if (name && name !== existing.name) {
      const conflict = await prisma.category.findUnique({ where: { name } });
      if (conflict) throw new ApiError(409, "Category name already exists");
    }

    if (parentId && Number(parentId) === Number(id)) {
      throw new ApiError(400, "Category cannot be its own parent");
    }

    if (parentId) {
      const parent = await prisma.category.findUnique({
        where: { id: Number(parentId) },
      });
      if (!parent) throw new ApiError(404, "Parent category not found");
    }

    const category = await prisma.category.update({
      where: { id: Number(id) },
      data: {
        ...(name !== undefined && { name }),
        ...(image !== undefined && { image }),
        ...(desc !== undefined && { desc }),
        ...(isActive !== undefined && { isActive }),
        ...(parentId !== undefined && {
          parentId: parentId ? Number(parentId) : null,
        }),
      },
      include: { parent: { select: { id: true, name: true } } },
    });

    res
      .status(200)
      .json(
        new ApiResponse(200, { category }, "Category updated successfully"),
      );
  } catch (error) {
    next(error);
  }
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.category.findUnique({
      where: { id: Number(id) },
      include: {
        _count: {
          select: { children: true, things: true, serviceProviders: true },
        },
      },
    });

    if (!existing) throw new ApiError(404, "Category not found");

    if (existing._count.children > 0) {
      throw new ApiError(
        409,
        `Cannot delete — category has ${existing._count.children} sub-category(s)`,
      );
    }

    if (existing._count.things > 0) {
      throw new ApiError(
        409,
        `Cannot delete — category has ${existing._count.things} thing(s) linked`,
      );
    }

    if (existing._count.serviceProviders > 0) {
      throw new ApiError(
        409,
        `Cannot delete — category has ${existing._count.serviceProviders} service provider(s) linked`,
      );
    }

    await prisma.category.delete({ where: { id: Number(id) } });

    res
      .status(200)
      .json(new ApiResponse(200, null, "Category deleted successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCategories,
  getRootCategories,
  expandCategory,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
