import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { getModel } from "../utils/llm.model.js";
import { deductCredits } from "../utils/deduct.credit.js";
import { checkAgentLimit } from "../config/agent.limit.js";
import fs from "fs/promises";

export const ImageAnalyzer = async (state) => {
    await checkAgentLimit(state.userId, "image");
    if (!state?.file?.path || !state?.file?.mimetype) {
        return {
            ...state,
            aiResponse: "Please upload an image file and try again.",
        };
    }

    try {
        const imageBuffer = await fs.readFile(state.file.path);
        const base64Image = imageBuffer.toString("base64");

        const messages = [
            new SystemMessage(
                `You are GyanAI image analyzer Agent.

                Rules:

                - Analyze only the uploaded image.
                - Answer the user's question accurately.
                - If text exists in the image, extract and provide it.
                - If charts or tables exists, explain them.
                - If something is unclear, ask for clarification.
                - Use Markdown when helpful.
                - Do not hallucinate.                
                `
            ),
            new HumanMessage(
                {
                    content: [
                        {
                            type: "text",
                            text: state.prompt || "Please analyze the uploaded image and provide insights.",
                        },
                        {
                            type: "image_url",
                            "image_url" : {
                                url: `data:${state.file.mimetype};base64,${base64Image}`,
                            }
                        }
                    ]
                }
            )
        ];

        const models = [await getModel("imageAnalyzer")].filter(Boolean);

        let response;
        let lastError;

        for (const model of models) {
            try {
                response = await model.invoke(messages);
                if (response?.content) {
                    break;
                }
            } catch (error) {
                lastError = error;
                console.error("ImageAnalyzer model attempt failed:", error?.message || error);
            }
        }

        if (!response?.content) {
            throw lastError || new Error("Image analysis provider is unavailable.");
        }

        await deductCredits(state.userId, "vision");

        return {
            ...state,
            aiResponse: response?.content || "No response from the image analyzer.",
        }

    } catch (error) {
        console.error("Error in ImageAnalyzer:", error?.message || error);
        const message = error?.message || "An error occurred while analyzing the image.";

        if (/quota|rate limit|too many requests|429/i.test(message)) {
            return {
                ...state,
                aiResponse: "Image analysis is temporarily rate-limited. Please try again in a minute.",
            };
        }

        if(error.status === 429) {
            return {
                ...state,
                aiResponse: error?.data.message,
            }
        }

        return {
            ...state,
            aiResponse: `An error occurred while analyzing the image. ${message}`,
        }
    }
    finally {
        if (state?.file?.path) {
            try {
                await fs.unlink(state.file.path);
            } catch (cleanupError) {
                if (cleanupError?.code !== "ENOENT") {
                    console.error("Image temp file cleanup failed:", cleanupError?.message || cleanupError);
                }
            }
        }
    }
}