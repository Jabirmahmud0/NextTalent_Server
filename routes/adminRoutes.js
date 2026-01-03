const express = require('express');
const router = express.Router();
const {
    getAdminStats,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getOrders,
    updateOrderToDelivered,
    getUsers,
    deleteUser,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/stats', protect, admin, getAdminStats);
router.route('/products')
    .get(protect, admin, getProducts)
    .post(protect, admin, createProduct);

router.route('/products/:id')
    .put(protect, admin, updateProduct)
    .delete(protect, admin, deleteProduct);

router.route('/orders')
    .get(protect, admin, getOrders);

router.route('/orders/:id/deliver')
    .put(protect, admin, updateOrderToDelivered);

router.route('/users')
    .get(protect, admin, getUsers);

router.route('/users/:id')
    .delete(protect, admin, deleteUser);

module.exports = router;