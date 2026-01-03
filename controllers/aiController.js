const asyncHandler = require('express-async-handler');
const model = require('../utils/gemini');
const Product = require('../models/Product');

// @desc    Chat with Nova AI
// @route   POST /api/ai/chat
// @access  Public
const chatWithNova = asyncHandler(async (req, res) => {
    const { message, history } = req.body;

    // Check if API key is valid
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_actual_gemini_api_key_here') {
        return res.status(500).json({ 
            message: 'AI service is currently unavailable. Please try again later.',
            reply: 'I\'m sorry, but the AI service is currently unavailable. Please try again later.'
        });
    }

    // Construct a system prompt with context
    const systemPrompt = `
    You are Nova, the AI assistant for TechHive, a premium electronics e-commerce store.
    Your goal is to help customers find products, answer technical questions, and guide them through the shopping process.
    Be helpful, concise, and professional. Use a friendly and high-tech tone.
    If asked about products, try to recommend items based on the user's query.
  `;

    // Combine system prompt with user message
    let fullPrompt = message;
    if (!history || history.length === 0) {
        fullPrompt = `${systemPrompt}\n\nUser: ${message}`;
    } else {
        // Include recent conversation history
        const recentHistory = history.slice(-4); // Last 2 exchanges
        let historyText = '';
        recentHistory.forEach(entry => {
            historyText += `${entry.role === 'user' ? 'User' : 'Assistant'}: ${entry.parts[0].text}\n`;
        });
        fullPrompt = `${systemPrompt}

Conversation History:
${historyText}
User: ${message}`;
    }

    try {
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });
    } catch (error) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ 
            message: 'AI service error. Please try again later.',
            reply: 'I\'m sorry, but I encountered an error. Please try again later.'
        });
    }
});

// @desc    Get AI Recommendations
// @route   POST /api/ai/recommend
// @access  Public
const getRecommendations = asyncHandler(async (req, res) => {
    const { userPreferences, viewedProducts } = req.body;

    // Check if API key is valid
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_actual_gemini_api_key_here') {
        // Fallback: return random products
        const fallback = await Product.find({}).limit(3);
        return res.json(fallback);
    }

    // Fetch a sample of products to give context to the AI
    const allProducts = await Product.find({}).select('name category brand price description');
    const productContext = JSON.stringify(allProducts.slice(0, 20)); // Limit context size

    const prompt = `
    Based on the following user preferences: ${JSON.stringify(userPreferences)}
    and viewed products: ${JSON.stringify(viewedProducts)},
    recommend 3 products from this list: ${productContext}.
    Return the result as a JSON array of product IDs only.
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Extract JSON from response (basic cleanup)
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const recommendedIds = JSON.parse(jsonStr);
        // Fetch full product details
        const recommendations = await Product.find({ _id: { $in: recommendedIds } });
        res.json(recommendations);
    } catch (error) {
        console.error('AI Recommendation Error:', error);
        // Fallback: return random products
        const fallback = await Product.find({}).limit(3);
        res.json(fallback);
    }
});

// @desc    Generate Product Description
// @route   POST /api/ai/generate
// @access  Admin
const generateDescription = asyncHandler(async (req, res) => {
    const { name, specs, tone } = req.body;

    // Check if API key is valid
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_actual_gemini_api_key_here') {
        return res.status(500).json({ 
            message: 'AI service is currently unavailable. Please try again later.',
            description: '<p>AI service is currently unavailable. Please try again later.</p>'
        });
    }

    const prompt = `
    Write a compelling product description for an electronic product named "${name}".
    Specifications: ${specs}.
    Tone: ${tone || 'Professional'}.
    Format: HTML (no markdown code blocks, just the HTML tags).
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ description: text });
    } catch (error) {
        console.error('AI Description Generation Error:', error);
        res.status(500).json({ 
            message: 'AI service error. Please try again later.',
            description: '<p>Failed to generate description. Please try again later.</p>'
        });
    }
});

// @desc    Analyze Review Sentiment
// @route   POST /api/ai/sentiment
// @access  Public
const analyzeSentiment = asyncHandler(async (req, res) => {
    const { reviewText } = req.body;

    // Check if API key is valid
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_actual_gemini_api_key_here') {
        return res.status(500).json({ 
            message: 'AI service is currently unavailable. Please try again later.',
            overallSentiment: 'neutral',
            confidence: 0.5,
            aspects: [],
            summary: 'AI service is currently unavailable.'
        });
    }

    const prompt = `
    Analyze the sentiment of the following product review: "${reviewText}"
    
    Provide a response in the following JSON format:
    {
      "overallSentiment": "positive|negative|neutral",
      "confidence": number between 0-1,
      "aspects": [
        {
          "aspect": "string (e.g., 'battery life', 'screen quality')",
          "sentiment": "positive|negative|neutral",
          "confidence": number between 0-1
        }
      ],
      "summary": "brief summary of the review sentiment"
    }
    
    Return only the JSON object, no additional text.
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Extract JSON from response
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const sentimentAnalysis = JSON.parse(jsonStr);
        res.json(sentimentAnalysis);
    } catch (error) {
        console.error('Sentiment Analysis Error:', error);
        res.status(500).json({ 
            overallSentiment: 'neutral',
            confidence: 0.5,
            aspects: [],
            summary: 'Failed to analyze sentiment due to AI service error.'
        });
    }
});

// @desc    Visual Search - Analyze Image
// @route   POST /api/ai/visual-search
// @access  Public
const visualSearch = asyncHandler(async (req, res) => {
    const { imageBase64 } = req.body;

    // Check if API key is valid
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_actual_gemini_api_key_here') {
        return res.status(500).json({ 
            message: 'AI service is currently unavailable. Please try again later.',
            category: 'Electronics',
            brand: null,
            features: ['Visual search unavailable'],
            keywords: ['electronics'],
            description: 'AI service is currently unavailable. Please try again later.'
        });
    }

    const prompt = `
    Analyze this image of an electronic product and identify:
    1. Product category (e.g., smartphone, laptop, headphones)
    2. Brand if recognizable
    3. Key features visible in the image
    4. Keywords that could be used to search for similar products
    
    Provide a response in the following JSON format:
    {
      "category": "product category",
      "brand": "brand name or null",
      "features": ["feature1", "feature2", ...],
      "keywords": ["keyword1", "keyword2", ...],
      "description": "brief description of the product in the image"
    }
    
    Return only the JSON object, no additional text.
  `;

    try {
        // For image analysis, we need to send both the prompt and the image
        const imageData = imageBase64.split(',')[1]; // Remove data URL prefix
        
        // Create the content array for the new SDK
        const contents = [
            prompt,
            {
                inlineData: {
                    data: imageData,
                    mimeType: 'image/jpeg'
                }
            }
        ];

        const result = await model.generateContent(contents);
        const response = await result.response;
        const text = response.text();

        // Extract JSON from response
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const visualSearchResult = JSON.parse(jsonStr);
        res.json(visualSearchResult);
    } catch (error) {
        console.error('Visual Search Error:', error);
        res.status(500).json({ 
            category: 'Electronics',
            brand: null,
            features: ['Visual search failed'],
            keywords: ['electronics'],
            description: 'Failed to analyze image due to AI service error.'
        });
    }
});

// Export function separately for internal use
const getSentimentAnalysis = analyzeSentiment;

module.exports = {
    chatWithNova,
    getRecommendations,
    generateDescription,
    analyzeSentiment,
    visualSearch,
    getSentimentAnalysis // For internal use
};