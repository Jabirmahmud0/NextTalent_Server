const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get user's wishlist
// @route   GET /api/users/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate('wishlist', 'name price image brand category rating numReviews countInStock');

    if (user) {
        res.json(user.wishlist);
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Add product to wishlist
// @route   POST /api/users/wishlist
// @access  Private
const addToWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.body;

    const user = await User.findById(req.user._id);
    const product = await Product.findById(productId);

    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    if (user) {
        // Check if product is already in wishlist
        const alreadyInWishlist = user.wishlist.find(item => item.toString() === productId);
        
        if (alreadyInWishlist) {
            res.status(400);
            throw new Error('Product is already in wishlist');
        }

        user.wishlist.push(productId);
        await user.save();
        
        res.json({
            message: 'Product added to wishlist',
            wishlist: await User.findById(req.user._id).populate('wishlist', 'name price image brand category rating numReviews countInStock')
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Remove product from wishlist
// @route   DELETE /api/users/wishlist
// @access  Private
const removeFromWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.body;

    const user = await User.findById(req.user._id);

    if (user) {
        user.wishlist = user.wishlist.filter(item => item.toString() !== productId);
        await user.save();
        
        res.json({
            message: 'Product removed from wishlist',
            wishlist: await User.findById(req.user._id).populate('wishlist', 'name price image brand category rating numReviews countInStock')
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Clear user's wishlist
// @route   DELETE /api/users/wishlist/clear
// @access  Private
const clearWishlist = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.wishlist = [];
        await user.save();
        
        res.json({ message: 'Wishlist cleared' });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get user's orders
// @route   GET /api/users/orders
// @access  Private
const getUserOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    
    res.json(orders);
});

// @desc    Get user's order by ID
// @route   GET /api/users/orders/:id
// @access  Private
const getUserOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate(
        'user',
        'name email'
    );
    
    if (order) {
        // Make sure the logged in user is the owner of the order
        if (order.user._id.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('Not authorized to access this order');
        }
        
        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    getUserOrders,
    getUserOrderById
};