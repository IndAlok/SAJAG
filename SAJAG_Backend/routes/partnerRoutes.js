const express = require('express');
const { body } = require('express-validator');
const {
  createPartner,
  getPartners,
  getPartner,
  updatePartner,
  deletePartner,
} = require('../controllers/partnerController');
const { protect, admin, optionalUser } = require('../middleware/authMiddleware');

const router = express.Router();

const partnerValidation = [
  body('name').trim().notEmpty().withMessage('Partner name is required'),
  body('type').trim().notEmpty().withMessage('Partner type is required'),
];

router.get('/', optionalUser, getPartners);
router.get('/:id', optionalUser, getPartner);

router.post('/', protect, admin, partnerValidation, createPartner);
router.put('/:id', protect, admin, updatePartner);
router.delete('/:id', protect, admin, deletePartner);

module.exports = router;
