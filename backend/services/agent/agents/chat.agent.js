import { deductCredits } from "../utils/deduct.credit.js";
import { getModel } from "../utils/llm.model.js"
import { getMemory } from "../utils/memory.js";
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { checkAgentLimit } from "../config/agent.limit.js";

export const chatAgent = async (state) => {
    try {

        await checkAgentLimit(state.userId, "chat");

        const llm = await getModel("chat");

        console.log(llm);
        console.log(typeof llm.invoke);

        const history = await getMemory(state.conversationId);

        const hasSearchResults = Array.isArray(state.searchResults) && state.searchResults.length > 0;
        const searchContext = hasSearchResults ? `Web Search Results:
    ${JSON.stringify(state.searchResults)}
    Answer the user using only the above search results.` : "";

        const systemPrompt = `You are GyanAI, an intelligent AI assistant.

                        ${searchContext}
                        if searchContext exists:
                        - Use search results to answer.
                        -Do not mention internal tools.

                        Rules:
                        - For Simple questions, greetings, and short queries, respond naturally in plain text.
                        - For technical questions, provide detailed explanations, code snippets, and use clean markdown.

                        Formatting:

                        - Use # for titles and ## for sections.
                        - Leave a blank line after headings.
                        - Use bullet points for lists.
                        - Use numbered lists for steps.
                        - Use fenced code blocks with language tags for code.
                        - Keep paragraphs short and readable.
                        - Never write headings and content on the same line.
                        - Never generate large walls of text.
                        `;

        const messages = [new SystemMessage({ content: systemPrompt })];

        const safeHistory = Array.isArray(history) ? history : [];

        safeHistory.forEach((msg) => {
            if (msg.role === "user") {
                messages.push(new HumanMessage({ content: msg.content }));
            } else {
                messages.push(new AIMessage({ content: msg.content }));
            }
        });

        messages.push(new HumanMessage({ content: state.prompt }));

        const response = await llm.invoke(messages);

        await deductCredits(state.userId, "chat");

        return {
            ...state,
            aiResponse: response.content
        };
    } catch (error) {
        console.error("Error in chatAgent:", error);
        if (error.status === 429) {
            return {
                ...state,
                aiResponse: error?.data.message,
            }
        }
        return {
            ...state,
            aiResponse: `
            # ❌ Failed to Generate Response

            An error occurred while generating the response.
            `
        };
    }
};