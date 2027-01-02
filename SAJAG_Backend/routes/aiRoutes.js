const express = require('express');
const { body } = require('express-validator');
const { chat } = require('../controllers/aiController');
const { optionalUser, signedIn } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const chatValidation = [
  body('message')
    .isString().bail()
    .trim()
    .isLength({ min: 1, max: 4000 })
    .withMessage('Message must be between 1 and 4000 characters'),
];

router.post('/chat', optionalUser, signedIn, aiLimiter, chatValidation, chat);

module.exports = router;
