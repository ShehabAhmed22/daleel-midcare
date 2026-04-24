const prisma = require("../../../config/db");
const { ApiError } = require("../../../utils/apiError");
const { ApiResponse } = require("../../../utils/apiResponse");
const { Pagination } = require("../../../utils/pagination");

const userSelect = {
  id: true,
  username: true,
  email: true,
  profilePic: true,
  phoneNumber: true,
  whatsAppNumber: true,
  address: true,
  typeofUser: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

// GET /api/users?page=1&limit=10&search=&role=
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;

    const where = {
      ...(search && {
        OR: [
          { username: { contains: search } },
          { email: { contains: search } },
          { phoneNumber: { contains: search } },
        ],
      }),
      ...(role && { role }),
    };

    const pagination = new Pagination({
      page: req.query.page,
      limit: req.query.limit,
    });

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        ...pagination.prismaArgs,
        orderBy: { createdAt: "desc" },
        select: userSelect,
      }),
      prisma.user.count({ where }),
    ]);

    pagination.total = total;
    pagination.totalPages = Math.ceil(total / pagination.limit);

    res
      .status(200)
      .json(new ApiResponse(200, { users, pagination: pagination.getMeta() }));
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:id
const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        ...userSelect,
        serviceProvider: {
          include: {
            serviceType: true,
            category: true,
            profile: true,
          },
        },
      },
    });

    if (!user) throw new ApiError(404, "User not found");

    res.status(200).json(new ApiResponse(200, { user }));
  } catch (error) {
    next(error);
  }
};

// POST /api/users
const createUser = async (req, res, next) => {
  try {
    const {
      username,
      email,
      password,
      profilePic,
      phoneNumber,
      whatsAppNumber,
      address,
      typeofUser,
      role,
    } = req.body;

    if (!username || !email || !password || !phoneNumber || !typeofUser) {
      throw new ApiError(
        400,
        "username, email, password, phoneNumber, typeofUser are required",
      );
    }

    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) throw new ApiError(409, "Email already in use");

    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });
    if (existingUsername) throw new ApiError(409, "Username already in use");

    // ⚠️ Hash the password before saving in production (bcrypt)
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password,
        profilePic,
        phoneNumber,
        whatsAppNumber,
        address,
        typeofUser,
        ...(role && { role }),
      },
      select: userSelect,
    });

    res
      .status(201)
      .json(new ApiResponse(201, { user }, "User created successfully"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      username,
      email,
      profilePic,
      phoneNumber,
      whatsAppNumber,
      address,
      typeofUser,
      role,
    } = req.body;

    const existing = await prisma.user.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "User not found");

    if (email && email !== existing.email) {
      const conflict = await prisma.user.findUnique({ where: { email } });
      if (conflict) throw new ApiError(409, "Email already in use");
    }

    if (username && username !== existing.username) {
      const conflict = await prisma.user.findUnique({ where: { username } });
      if (conflict) throw new ApiError(409, "Username already in use");
    }

    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        ...(username !== undefined && { username }),
        ...(email !== undefined && { email }),
        ...(profilePic !== undefined && { profilePic }),
        ...(phoneNumber !== undefined && { phoneNumber }),
        ...(whatsAppNumber !== undefined && { whatsAppNumber }),
        ...(address !== undefined && { address }),
        ...(typeofUser !== undefined && { typeofUser }),
        ...(role !== undefined && { role }),
      },
      select: userSelect,
    });

    res
      .status(200)
      .json(new ApiResponse(200, { user }, "User updated successfully"));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.user.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) throw new ApiError(404, "User not found");

    await prisma.user.delete({ where: { id: Number(id) } });

    res
      .status(200)
      .json(new ApiResponse(200, null, "User deleted successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
