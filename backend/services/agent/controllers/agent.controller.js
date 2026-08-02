import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessage } from "../utils/memory.js";

export const agent = async (req, res, next) => {
    try {
        const { prompt, conversationId, agent } = req.body;
        const file = req.file; // Access the uploaded file if needed

        const userId = req.headers["x-user-id"];

        await addMessage(conversationId, "user", prompt);

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            role: "user",
            conversationId,
            content: prompt
        });

        const result = await graph.invoke({
            prompt,
            conversationId,
            agent,
            userId,
            file
        });
        const response = typeof result?.aiResponse === "string" && result.aiResponse.trim()
            ? result.aiResponse
            : "I could not generate a response for that request. Please try again.";
        await addMessage(conversationId, "assistant", response);
        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            role: "assistant",
            conversationId,
            content: response,
            images: result?.images || [],
            artifacts: result?.artifacts || []
        });
        res.status(200).json({ 
            answer: response,
            images: result?.images || [],
            artifacts: result?.artifacts || []
         });
    } catch (error) {
        next(error);
    }
};