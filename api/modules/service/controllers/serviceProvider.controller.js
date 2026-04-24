const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

const providerInclude = {
  user: { select: { id: true, username: true, email: true } },
  serviceType: true,
  category: true,
};

// ✅ GET ALL
const getAllServiceProviders = async (req, res, next) => {
  try {
    const {
      search,
      categoryId,
      serviceTypeId,
      status, // "PENDING" | "ACCEPTED" | "REJECTED"
      isActive, // "true" | "false"
    } = req.query;

    const where = {
      ...(search && { name: { contains: search, mode: "insensitive" } }),
      ...(categoryId && { categoryId: Number(categoryId) }),
      ...(serviceTypeId && { serviceTypeId: Number(serviceTypeId) }),
      ...(status && { status }),
      ...(isActive !== undefined && { isActive: isActive === "true" }),
    };

    const pagination = new Pagination({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    const [data, total] = await Promise.all([
      prisma.serviceProvider.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        include: providerInclude,
      }),
      prisma.serviceProvider.count({ where }),
    ]);

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    res.json(
      new ApiResponse(200, {
        data,
        meta: pagination.getMeta(),
      }),
    );
  } catch (e) {
    next(e);
  }
};

// ✅ GET BY ID
const getServiceProviderById = async (req, res, next) => {
  try {
    const data = await prisma.serviceProvider.findUnique({
      where: { id: Number(req.params.id) },
      include: providerInclude,
    });

    if (!data) throw new ApiError(404, "Provider not found");

    res.json(new ApiResponse(200, { data }));
  } catch (e) {
    next(e);
  }
};

// ✅ CREATE
const createServiceProvider = async (req, res, next) => {
  try {
    const {
      name,
      serviceTypeId,
      categoryId,
      phoneNumber,
      whatsPhoneNumber,
      age,
      address,
      profilePic,
      openedAt,
      closedAt,
    } = req.body;

    if (!name) throw new ApiError(400, "name is required");
    if (!serviceTypeId) throw new ApiError(400, "serviceTypeId is required");
    if (!categoryId) throw new ApiError(400, "categoryId is required");
    if (!phoneNumber) throw new ApiError(400, "phoneNumber is required");

    const provider = await prisma.serviceProvider.create({
      data: {
        name,
        userId: req.user.id,
        serviceTypeId: Number(serviceTypeId),
        categoryId: Number(categoryId),
        phoneNumber,
        ...(whatsPhoneNumber && { whatsPhoneNumber }),
        ...(age && { age: Number(age) }),
        ...(address && { address }),
        ...(profilePic && { profilePic }),
        ...(openedAt && { openedAt }),
        ...(closedAt && { closedAt }),
      },
      include: providerInclude,
    });

    res.json(new ApiResponse(201, { data: provider }));
  } catch (e) {
    next(e);
  }
};

// ✅ UPDATE  (owner can edit own fields; ADMIN can also change status / isActive)
const updateServiceProvider = async (req, res, next) => {
  try {
    const providerId = Number(req.params.id);
    const isAdmin = req.user?.role === "ADMIN";

    const existing = await prisma.serviceProvider.findUnique({
      where: { id: providerId },
    });
    if (!existing) throw new ApiError(404, "Provider not found");

    // Non-admins can only edit their own provider
    if (!isAdmin && existing.userId !== req.user.id) {
      throw new ApiError(403, "Forbidden");
    }

    const {
      name,
      serviceTypeId,
      categoryId,
      phoneNumber,
      whatsPhoneNumber,
      age,
      address,
      profilePic,
      openedAt,
      closedAt,
      // Admin-only fields
      status,
      isActive,
    } = req.body;

    if (status && !["PENDING", "ACCEPTED", "REJECTED"].includes(status)) {
      throw new ApiError(400, "status must be PENDING | ACCEPTED | REJECTED");
    }

    const updated = await prisma.serviceProvider.update({
      where: { id: providerId },
      data: {
        ...(name && { name }),
        ...(serviceTypeId && { serviceTypeId: Number(serviceTypeId) }),
        ...(categoryId && { categoryId: Number(categoryId) }),
        ...(phoneNumber && { phoneNumber }),
        ...(whatsPhoneNumber !== undefined && { whatsPhoneNumber }),
        ...(age !== undefined && { age: age ? Number(age) : null }),
        ...(address !== undefined && { address }),
        ...(profilePic !== undefined && { profilePic }),
        ...(openedAt !== undefined && { openedAt }),
        ...(closedAt !== undefined && { closedAt }),
        // Only admins may flip status / isActive
        ...(isAdmin && status && { status }),
        ...(isAdmin &&
          isActive !== undefined && {
            isActive: isActive === true || isActive === "true",
          }),
      },
      include: providerInclude,
    });

    res.json(new ApiResponse(200, { data: updated }));
  } catch (e) {
    next(e);
  }
};

// ✅ DELETE (ADMIN only — enforced in router)
const deleteServiceProvider = async (req, res, next) => {
  try {
    const existing = await prisma.serviceProvider.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!existing) throw new ApiError(404, "Provider not found");

    await prisma.serviceProvider.delete({
      where: { id: Number(req.params.id) },
    });

    res.json(new ApiResponse(200, null, "Deleted successfully"));
  } catch (e) {
    next(e);
  }
};

module.exports = {
  getAllServiceProviders,
  getServiceProviderById,
  createServiceProvider,
  updateServiceProvider,
  deleteServiceProvider,
};
