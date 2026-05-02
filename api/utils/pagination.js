/**
 * @param {object} options
 * @param {number} options.page       - Current page (default: 1)
 * @param {number} options.limit      - Items per page (default: 10)
 * @param {number} options.total      - Total number of records
 */
class Pagination {
  constructor({ page = 1, limit = 10, total = 0 } = {}) {
    this.page = Math.max(1, parseInt(page));
    this.limit = Math.min(100, Math.max(1, parseInt(limit))); // cap at 100
    this.total = parseInt(total);
    this.totalPages = Math.ceil(this.total / this.limit);
    this.skip = (this.page - 1) * this.limit;
  }

  /** Prisma-ready { skip, take } */
  get prismaArgs() {
    return { skip: this.skip, take: this.limit };
  }

  /** Attach pagination meta to any ApiResponse data object */
  getMeta() {
    return {
      total: this.total,
      page: this.page,
      limit: this.limit,
      totalPages: this.totalPages,
      hasNextPage: this.page < this.totalPages,
      hasPrevPage: this.page > 1,
    };
  }
}

module.exports = { Pagination };
