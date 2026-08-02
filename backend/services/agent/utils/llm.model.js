import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenRouter } from "@langchain/openrouter";
import dotenv from "dotenv";
dotenv.config();

export const openrouter = new ChatOpenRouter({
    model: "deepseek/deepseek-chat",
    temperature: 0,
    maxTokens: 2500,
    apiKey: process.env.OPENROUTER_API_KEY,
});


export const groq = new ChatGroq({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
    maxTokens: undefined,
    maxRetries: 2,
    apiKey: process.env.GROQ_API_KEY,
});

const getGeminiModel = () => new ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    apiKey: process.env.GOOGLE_API_KEY,
});

export const getModel = (agent) => {
    switch (agent) {
        case "chat":
            return groq;
        case "vision":
        case "image":
            return groq;
        case "coding":
            return openrouter;
        case "imageAnalyzer":
            return getGeminiModel();
        case "pdfRag":
            return getGeminiModel();
        case "ppt":
            return openrouter;
        case "search":
            return groq;
        default:
            return groq;
    }
};