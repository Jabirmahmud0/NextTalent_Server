const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    getUserOrders,
    getUserOrderById
} = require('../controllers/userController');

// All routes are protected since they require authentication
router.route('/wishlist')
    .get(protect, getWishlist)
    .post(protect, addToWishlist)
    .delete(protect, removeFromWishlist);

router.route('/wishlist/clear')
    .delete(protect, clearWishlist);

// Order routes
router.route('/orders')
    .get(protect, getUserOrders);
    
router.route('/orders/:id')
    .get(protect, getUserOrderById);

module.exports = router;