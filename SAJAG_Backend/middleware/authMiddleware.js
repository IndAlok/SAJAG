const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { isFirebaseToken, verifyFirebaseToken } = require('../utils/firebaseToken');

const findUser = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  return prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      name: true,
      email: true,
      organization: true,
      role: true,
    },
  });
};

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const user = await findUser(token);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found',
        });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Not authorized as admin',
    });
  }
};

// public routes stay open when the token is missing or not valid.
const optionalUser = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];

  if (token) {
    try {
      req.user = isFirebaseToken(token) ? await verifyFirebaseToken(token) : await findUser(token);
    } catch (error) {
      console.error('Auth middleware error:', error.message);
    }
  }
  next();
};

const signedIn = (req, res, next) => {
  if (req.user) return next();
  res.status(401).json({
    success: false,
    message: 'Please sign in with your account to use this',
  });
};

module.exports = { protect, admin, optionalUser, signedIn };
