import { getModel } from "../utils/llm.model.js";
import { generatePpt } from "../utils/generatePpt.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getDownloadUrl } from "../utils/getDownloadUrl.js";
import { deductCredits } from "../utils/deduct.credit.js";
import { checkAgentLimit } from "../config/agent.limit.js";

const parsePptJson = (rawContent) => {
	const content = String(rawContent ?? "").trim();
	if (!content) {
		throw new Error("Empty model response.");
	}

	const normalized = content
		.replace(/^```json\s*/i, "")
		.replace(/^```\s*/i, "")
		.replace(/\s*```$/i, "")
		.trim();

	const match = normalized.match(/\{[\s\S]*\}/);
	if (!match) {
		throw new Error("No JSON object found.");
	}

	const parsed = JSON.parse(match[0]);
	if (!Array.isArray(parsed?.slides)) {
		throw new Error("Invalid PPT JSON format.");
	}

	return parsed;
};

const buildFallbackDeck = (topic) => ({
	title: `Presentation on ${topic}`,
	subtitle: "Generated fallback outline",
	slides: [
		{ title: "Introduction", points: ["Topic overview", "Why it matters", "Scope and context", "Audience goals"] },
		{ title: "Current Landscape", points: ["Key background", "Current trends", "Important stakeholders", "Core challenges"] },
		{ title: "Opportunities", points: ["Strategic opportunities", "Potential impact", "Near-term actions", "Long-term value"] },
		{ title: "Implementation", points: ["Execution approach", "Required resources", "Milestones", "Risk management"] },
		{ title: "Outcomes", points: ["Expected results", "Success metrics", "Review cadence", "Optimization loop"] },
		{ title: "Conclusion", points: ["Key takeaways", "Action items", "Next steps", "Q&A prompt"] },
	],
});

export const pptAgent = async (state) => {
    await checkAgentLimit(state.userId, "ppt");
	try {
		const llm = await getModel("ppt");

		const prompt = `
		You are a professional presentation designer.

		Return ONLY valid JSON.

		Format:
		{
		"title": "",
		"subtitle": "",
		"slides": [{
		"title": "",
		"points": ["", "", "", ""],
		}]
		}

		Rules: 

		- Generate exactly 6 content slides.
		- Each slide must have 4-6 concise bullet points.
		- No markdown.
		- No explanation.
		- No code block.
		- Return ONLY valid JSON.

		Topic: ${state.prompt}
		`;
		const response = await llm.invoke(prompt);
		let data;
		try {
			data = parsePptJson(response?.content);
		} catch (parseError) {
			console.error("PPT parse fallback:", parseError?.message || parseError);
			data = buildFallbackDeck(state.prompt);
		}
		await deductCredits(state.userId, "ppt");
		const ppt = await generatePpt(data);

		const buffer = await ppt.write({
			outputType: "nodebuffer",
		});

		const fileName = `ppt-${Date.now()}.pptx`;

		await uploadToS3(buffer, fileName, "application/vnd.openxmlformats-officedocument.presentationml.presentation");

		const downloadUrl = await getDownloadUrl(fileName, 24 * 60 * 60); // 24 hours

		return {
			...state,
			aiResponse: [
				"✅ Presentation Generated",
				"",
				`# ${data.title}`,
				"",
				`[⬇️ Download PPT](${downloadUrl})`,
				"",
				"_Link expires in 24 hours._",
			].join("\n")
		}

	} catch (error) {
		console.error("Error in pptAgent:", error);
		const message = error?.message || "Failed to generate presentation. Please try again.";
		if(error.status === 429) {
			return {
				...state,
				aiResponse: error?.data.message,
			}
		}
		if (/insufficient credits/i.test(message)) {
			return {
				...state,
				aiResponse: "❌ Insufficient credits for PPT generation.",
			};
		}
		return {
			...state,
			aiResponse: `❌ Failed to generate presentation. ${message}`,
		};
	}
};