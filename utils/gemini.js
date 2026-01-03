const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use the new model name with the old SDK
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

module.exports = model;
