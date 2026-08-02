import { getModel } from "../utils/llm.model.js";
import axios from "axios";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getDownloadUrl } from "../utils/getDownloadUrl.js";
import { deductCredits } from "../utils/deduct.credit.js";
import { checkAgentLimit } from "../config/agent.limit.js";

const buildImagePrompt = async (prompt) => {
	try {
		const llm = await getModel("vision");
		const res = await llm.invoke(`
		You are an elite AI image prompt engineer.
		Convert the user request into highly detailed image generation prompts.

		Requirements:

		- Cinematic lighting
		- Professional composition
		- Ultra realistic
		- High resolution
		- High detail
		- Beautiful color palette
		- Sharp focus
		- 8K quality
		- Photorealistic
		- Depth of field
		- Professional photography
		- Stunning visuals

		Return only the image prompt.

		User Request:
		${prompt}
		`);

		return String(res?.content || "").trim() || String(prompt || "").trim();
	} catch {
		return String(prompt || "").trim();
	}
};

export const visionAgent = async (state) => {
    await checkAgentLimit(state.userId, "vision");

	try {
		const prompt = await buildImagePrompt(state.prompt);

		const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;
		let downloadableUrl = imageUrl;

		try {
			const imageRes = await axios.get(imageUrl, {
				responseType: "arraybuffer",
				timeout: 20000,
			});

			const buffer = Buffer.from(imageRes.data);
			const fileName = `image_${Date.now()}.png`;

			await uploadToS3(buffer, fileName, "image/png");
			downloadableUrl = await getDownloadUrl(fileName, 24 * 60 * 60); // 24 hour expiration
		} catch (storageError) {
			console.error("Vision storage fallback to direct URL:", storageError?.message || storageError);
		}

		await deductCredits(state.userId, "vision");

		return {
			...state,
			aiResponse: [
				`![Generated Image](${downloadableUrl})`,
				"",
				`⬇️ [Download Image](${downloadableUrl})`,
				"",
				downloadableUrl === imageUrl
					? "⏳ Direct link generated."
					: "⏳ Link expires in 24 hours."
			].join("\n")
		}
	} catch (error) {
		console.error("Error in visionAgent:", error);
		const message = error?.message || "An error occurred while generating the image.";
		if (/insufficient credits/i.test(message)) {
			return {
				...state,
				aiResponse: "❌ Insufficient credits for Vision generation.",
			};
		}
		if (error.status === 429) {
			return {
				...state,
				aiResponse: error?.data.message,
			}
		}
		return {
			...state,
			aiResponse: `
			❌ Failed to Generate Image

			${message}
			`
		};
	}
};