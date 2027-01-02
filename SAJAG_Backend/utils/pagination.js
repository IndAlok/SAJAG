const MAX_LIMIT = 100;

const positive = (value, fallback) => {
  const number = parseInt(value, 10);
  return number > 0 ? number : fallback;
};

const getPagination = (query, defaultLimit) => {
  const page = positive(query.page, 1);
  const limit = Math.min(positive(query.limit, defaultLimit), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit };
};

module.exports = { getPagination };
