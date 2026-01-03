const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createOrder, getOrderById, getMyOrders } = require('../controllers/orderController');

router.route('/')
    .post(protect, createOrder)
    .get(protect, getMyOrders);

router.route('/:id')
    .get(protect, getOrderById);

module.exports = router;