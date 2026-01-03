const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
    const products = await Product.find({});
    res.json(products);
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        res.json(product);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

const { getSentimentAnalysis } = require('../controllers/aiController');

// @desc    Create product review
// @route   POST /api/products/:id/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
    const { rating, comment, image } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
        const review = {
            name: req.user.name,
            rating: Number(rating),
            comment,
            image,
            user: req.user._id,
            verified: true // Assuming all reviews from logged-in users are verified
        };

        // Check if user already reviewed this product
        const existingReview = product.reviews.find(
            r => r.user.toString() === req.user._id.toString()
        );

        if (existingReview) {
            res.status(400);
            throw new Error('Product already reviewed');
        }

        product.reviews.push(review);
        product.numReviews = product.reviews.length;

        // Recalculate rating
        product.rating = product.reviews.reduce((acc, item) => acc + item.rating, 0) / product.reviews.length;

        await product.save();

        // Run AI sentiment analysis on the review
        try {
            const sentimentResult = await getSentimentAnalysis({ reviewText: comment });
            
            // Update the review with AI sentiment analysis
            const updatedReview = product.reviews[product.reviews.length - 1];
            updatedReview.aiSentiment = sentimentResult;
            
            await product.save();
        } catch (error) {
            console.error('AI Sentiment Analysis Error:', error);
            // Continue without sentiment analysis if AI service fails
        }

        res.status(201).json({ message: 'Review added' });
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

module.exports = {
    getProducts,
    getProductById,
    createReview,
};
