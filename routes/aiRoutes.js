const express = require('express');
const router = express.Router();
const {
    chatWithNova,
    getRecommendations,
    generateDescription,
    analyzeSentiment,
    visualSearch,
} = require('../controllers/aiController');

router.post('/chat', chatWithNova);
router.post('/recommend', getRecommendations);
router.post('/generate', generateDescription);
router.post('/sentiment', analyzeSentiment);
router.post('/visual-search', visualSearch);

module.exports = router;