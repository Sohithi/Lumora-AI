
const { GoogleGenAI } = require("@google/genai");

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing from the .env file.");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const generateQuestions = async ({
  topic,
  numberOfQuestions,
  difficulty
}) => {
  try {
    const prompt = `
Generate exactly ${numberOfQuestions} multiple-choice questions about "${topic}".

Difficulty: ${difficulty}

Return ONLY valid JSON in this format:
{
  "questions": [
    {
      "questionText": "Question text",
      "options": [
        { "text": "Option A" },
        { "text": "Option B" },
        { "text": "Option C" },
        { "text": "Option D" }
      ],
      "correctOption": 0,
      "marks": 1,
      "explanation": "Explanation of the correct answer",
      "difficulty": "${difficulty}"
    }
  ]
}

Rules:
- Generate exactly ${numberOfQuestions} questions.
- Provide exactly four options per question.
- correctOption must be an integer from 0 to 3.
- Only one option must be correct.
- Questions must be accurate and educational.
- Do not repeat questions.
- Do not include markdown outside the JSON.
`;

    console.log("Sending question generation request to Gemini...");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    const cleanedText = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let parsedResponse;

    try {
      parsedResponse = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("Gemini JSON parsing failed:", parseError.message);
      console.error("Gemini response:", responseText);
      throw new Error("Gemini returned invalid JSON.");
    }

    if (
      !parsedResponse ||
      !Array.isArray(parsedResponse.questions)
    ) {
      throw new Error(
        "Gemini response does not contain a valid questions array."
      );
    }

    console.log(
      `Gemini generated ${parsedResponse.questions.length} questions successfully.`
    );

    return parsedResponse.questions;

  } catch (error) {
    console.error("GEMINI SERVICE ERROR:", {
      message: error.message,
      status: error.status,
      code: error.code
    });

    throw error;
  }
};

module.exports = { generateQuestions };
