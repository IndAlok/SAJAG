const { rateLimit } = require('express-rate-limit');

const limiter = (options) => rateLimit({
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
  ...options,
});

const loginLimiter = limiter({ windowMs: 15 * 60 * 1000, limit: 20, skipSuccessfulRequests: true });
const registerLimiter = limiter({ windowMs: 60 * 60 * 1000, limit: 10 });
const aiLimiter = limiter({ windowMs: 10 * 60 * 1000, limit: 20, keyGenerator: (req) => req.user.id });

module.exports = { loginLimiter, registerLimiter, aiLimiter };
