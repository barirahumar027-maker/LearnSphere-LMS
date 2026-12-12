
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.warn("Gemini API key is missing. AI features will remain unavailable.");
}

const genAI = apiKey
    ? new GoogleGenerativeAI(apiKey)
    : null;

const getAIModel = () => {
    if (!genAI) {
        throw new Error("Gemini API key is not configured.");
    }

    return genAI.getGenerativeModel({
        model: "gemini-2.5-flash"
    });
};

module.exports = {
    genAI,
    getAIModel
};
