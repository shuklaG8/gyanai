import { getModel } from "../utils/llm.model.js";
import searchTool from "../utils/tavily.js";
import { deductCredits } from "../utils/deduct.credit.js";
import { checkAgentLimit } from "../config/agent.limit.js";

export const searchAgent = async (state) => {
    await checkAgentLimit(state.userId, "search");
	try {
		const results = await searchTool.invoke({
			query: state.prompt,
		});

		const normalizedResults = Array.isArray(results)
			? results
			: Array.isArray(results?.results)
				? results.results
				: [];

		const normalizedImages = Array.isArray(results?.images) ? results.images : [];

		await deductCredits(state.userId, "search");

		return {
			...state,
			searchResults: normalizedResults,
			images: normalizedImages,
		}
	} catch (error) {
		console.error("Error in searchAgent:", error?.message || error);
		if (error.status === 429) {
			return {
				...state,
				aiResponse: error?.data.message,
			}
		}
		return {
			...state,
			searchResults: null,
			images: []
		}
	}
};