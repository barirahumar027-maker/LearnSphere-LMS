
const { getAIModel } = require("../config/ai");

// Generate AI response
const generateAIResponse = async (prompt) => {
    try {
        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            throw new Error("Please provide a valid prompt.");
        }

        const model = getAIModel();

        const result = await model.generateContent(prompt.trim());

        const response = result.response;
        const text = response.text();

        return {
            success: true,
            response: text
        };

    } catch (error) {
        console.error("Gemini AI Error:", error.message);
        throw new Error("Unable to generate AI response.");
    }
};


// Generate course description
const generateCourseDescription = async (courseTitle, category) => {
    const prompt = `
        Write a professional and engaging online course description.

        Course Title: ${courseTitle}
        Category: ${category}

        Include:
        - Course overview
        - What students will learn
        - Skills students will gain

        Use simple and clear English.
    `;

    return generateAIResponse(prompt);
};


// Generate study assistance
const generateStudyHelp = async (topic, question) => {
    const prompt = `
        You are a helpful educational assistant for LearnSphere LMS.

        Topic: ${topic}
        Student Question: ${question}

        Explain the concept in simple English.
        Give a clear example where useful.
        Encourage learning rather than simply giving unexplained answers.
    `;

    return generateAIResponse(prompt);
};


module.exports = {
    generateAIResponse,
    generateCourseDescription,
    generateStudyHelp
};

