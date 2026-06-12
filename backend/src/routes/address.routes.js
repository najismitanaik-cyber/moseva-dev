// src/routes/address.routes.js
const express = require('express');
const addressController = require('../controllers/address.controller');
const authenticate = require('../middleware/auth');

const router = express.Router();

// All address routes require authentication
router.use(authenticate);

router.get('/', addressController.getAddresses);
router.post('/', addressController.createAddress);
router.put('/:addressId', addressController.updateAddress);
router.delete('/:addressId', addressController.deleteAddress);
router.post('/:addressId/select', addressController.selectAddress);

module.exports = router;
