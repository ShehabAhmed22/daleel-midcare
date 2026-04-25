const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

const providerInclude = {
  user: { select: { id: true, username: true, phoneNumber: true, role: true } },
  serviceType: true,
  category: true,
};

// ─────────────────────────────────────────────────────────────
// GET ALL  (public — filters + pagination)
// ─────────────────────────────────────────────────────────────
const getAllServiceProviders = async (req, res, next) => {
  try {
    const { search, categoryId, serviceTypeId, status, isActive } = req.query;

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

    res.json(new ApiResponse(200, { data, meta: pagination.getMeta() }));
  } catch (e) {
    next(e);
  }
};

// ─────────────────────────────────────────────────────────────
// GET BY ID
// ─────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────
// GET MY PROVIDERS  (all providers belonging to logged-in user)
// ─────────────────────────────────────────────────────────────
const getMyServiceProviders = async (req, res, next) => {
  try {
    const pagination = new Pagination({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    const where = { userId: req.user.id };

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

    res.json(new ApiResponse(200, { data, meta: pagination.getMeta() }));
  } catch (e) {
    next(e);
  }
};

// ─────────────────────────────────────────────────────────────
// CREATE  (any authenticated user — unlimited providers per user)
// First provider → upgrade role to SERVICE_PROVIDER
// ─────────────────────────────────────────────────────────────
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
      days,
      openedAt,
      closedAt,
    } = req.body;

    if (!name) throw new ApiError(400, "name is required");
    if (!serviceTypeId) throw new ApiError(400, "serviceTypeId is required");
    if (!categoryId) throw new ApiError(400, "categoryId is required");
    if (!phoneNumber) throw new ApiError(400, "phoneNumber is required");

    // Phone must be unique across all providers
    const phoneTaken = await prisma.serviceProvider.findUnique({
      where: { phoneNumber },
    });
    if (phoneTaken) {
      throw new ApiError(409, "Phone number already used by another provider");
    }

    // Check if this is user's first provider → upgrade role
    const existingCount = await prisma.serviceProvider.count({
      where: { userId: req.user.id },
    });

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
        ...(days && { days }),
        ...(openedAt && { openedAt }),
        ...(closedAt && { closedAt }),
        status: "PENDING",
      },
      include: providerInclude,
    });

    // Upgrade role only on first provider creation
    if (existingCount === 0) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { role: "SERVICE_PROVIDER" },
      });
    }

    res.json(
      new ApiResponse(
        201,
        { data: provider },
        "Provider created — pending review",
      ),
    );
  } catch (e) {
    next(e);
  }
};

// ─────────────────────────────────────────────────────────────
// UPDATE  (owner edits own fields; ADMIN can also change status/isActive)
// ─────────────────────────────────────────────────────────────
const updateServiceProvider = async (req, res, next) => {
  try {
    const providerId = Number(req.params.id);
    const isAdmin = req.user?.role === "ADMIN";

    const existing = await prisma.serviceProvider.findUnique({
      where: { id: providerId },
    });
    if (!existing) throw new ApiError(404, "Provider not found");

    // Non-admins can only edit their own providers
    if (!isAdmin && existing.userId !== req.user.id) {
      throw new ApiError(403, "Forbidden — this is not your provider");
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
      days,
      openedAt,
      closedAt,
      // Admin-only
      status,
      isActive,
    } = req.body;

    if (status && !["PENDING", "ACCEPTED", "REJECTED"].includes(status)) {
      throw new ApiError(400, "status must be PENDING | ACCEPTED | REJECTED");
    }

    // If phone is changing, ensure it's still unique
    if (phoneNumber && phoneNumber !== existing.phoneNumber) {
      const phoneTaken = await prisma.serviceProvider.findUnique({
        where: { phoneNumber },
      });
      if (phoneTaken) {
        throw new ApiError(
          409,
          "Phone number already used by another provider",
        );
      }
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
        ...(days !== undefined && { days }),
        ...(openedAt !== undefined && { openedAt }),
        ...(closedAt !== undefined && { closedAt }),
        // Admin-only fields
        ...(isAdmin && status && { status }),
        ...(isAdmin &&
          isActive !== undefined && {
            isActive: isActive === true || isActive === "true",
          }),
      },
      include: providerInclude,
    });

    // ── Role sync on status change ──────────────────────────
    if (isAdmin && status) {
      if (status === "REJECTED") {
        // Check if the user still has other non-rejected providers
        const activeCount = await prisma.serviceProvider.count({
          where: {
            userId: existing.userId,
            status: { not: "REJECTED" },
          },
        });
        // Downgrade only if no remaining active/pending providers
        if (activeCount === 0) {
          await prisma.user.update({
            where: { id: existing.userId },
            data: { role: "USER" },
          });
        }
      }

      if (status === "ACCEPTED") {
        await prisma.user.update({
          where: { id: existing.userId },
          data: { role: "SERVICE_PROVIDER" },
        });
      }
    }

    res.json(new ApiResponse(200, { data: updated }));
  } catch (e) {
    next(e);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE  (ADMIN only — enforced in router)
// Downgrades user role if they have no more providers
// ─────────────────────────────────────────────────────────────
const deleteServiceProvider = async (req, res, next) => {
  try {
    const providerId = Number(req.params.id);

    const existing = await prisma.serviceProvider.findUnique({
      where: { id: providerId },
    });
    if (!existing) throw new ApiError(404, "Provider not found");

    await prisma.serviceProvider.delete({ where: { id: providerId } });

    // Check remaining providers for this user
    const remainingCount = await prisma.serviceProvider.count({
      where: { userId: existing.userId },
    });

    if (remainingCount === 0) {
      await prisma.user.update({
        where: { id: existing.userId },
        data: { role: "USER" },
      });
    }

    res.json(new ApiResponse(200, null, "Deleted successfully"));
  } catch (e) {
    next(e);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE MY PROVIDER  (owner deletes one of their own providers)
// ─────────────────────────────────────────────────────────────
const deleteMyServiceProvider = async (req, res, next) => {
  try {
    const providerId = Number(req.params.id);

    const existing = await prisma.serviceProvider.findUnique({
      where: { id: providerId },
    });

    if (!existing) throw new ApiError(404, "Provider not found");
    if (existing.userId !== req.user.id) {
      throw new ApiError(403, "Forbidden — this is not your provider");
    }

    await prisma.serviceProvider.delete({ where: { id: providerId } });

    // Downgrade role only if user has no more providers left
    const remainingCount = await prisma.serviceProvider.count({
      where: { userId: req.user.id },
    });

    if (remainingCount === 0) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { role: "USER" },
      });
    }

    res.json(new ApiResponse(200, null, "Your provider was deleted"));
  } catch (e) {
    next(e);
  }
};

module.exports = {
  getAllServiceProviders,
  getServiceProviderById,
  getMyServiceProviders,
  createServiceProvider,
  updateServiceProvider,
  deleteServiceProvider,
  deleteMyServiceProvider,
};
