/**
 * Builds pagination metadata and mongoose query options from request query params.
 * @param {object} query - req.query
 * @param {number} [defaultLimit=10]
 * @returns {{ skip: number, limit: number, page: number, getPaginationMeta: (totalDocs: number) => object }}
 */
const paginate = (query, defaultLimit = 10) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;

  const getPaginationMeta = (totalDocs) => ({
    totalDocs,
    totalPages: Math.ceil(totalDocs / limit),
    currentPage: page,
    limit,
    hasNextPage: page < Math.ceil(totalDocs / limit),
    hasPrevPage: page > 1,
  });

  return { skip, limit, page, getPaginationMeta };
};

module.exports = paginate;
