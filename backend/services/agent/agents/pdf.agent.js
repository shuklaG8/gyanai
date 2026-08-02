import { getModel } from "../utils/llm.model.js";
import { generatePdf } from "../utils/generatePdf.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getDownloadUrl } from "../utils/getDownloadUrl.js";
import { deductCredits } from "../utils/deduct.credit.js";
import { checkAgentLimit } from "../config/agent.limit.js";

export const pdfAgent = async (state) => {
    let response;

    try {
    await checkAgentLimit(state.userId, "pdf");
        const llm = await getModel("pdf");

        const prompt = `
You are an expert document writer.

IMPORTANT RULES:

- Return ONLY valid JSON.
- Do NOT use markdown.
- Do NOT wrap the JSON inside \`\`\`json.
- Do NOT explain anything.
- The first character must be {
- The last character must be }

Return exactly this structure:

{
  "title": "",
  "subtitle": "",
  "sections": [
    {
      "heading": "",
      "points": [
        "",
        ""
      ]
    }
  ]
}

Generate 4-8 sections.

Each section should contain 3-6 concise bullet points.

Topic:
${state.prompt}
`;

        response = await llm.invoke(prompt);
        await deductCredits(state.userId, "pdf");

        let raw = response.content.trim();

        // Remove markdown code fences if the model still returns them
        raw = raw
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();

        const data = JSON.parse(raw);

        const pdfBuffer = await generatePdf(data);

        const fileName = `pdf-${Date.now()}.pdf`;

        await uploadToS3(
            pdfBuffer,
            fileName,
            "application/pdf"
        );

        const downloadUrl = await getDownloadUrl(
            fileName,
            60 * 10
        );

        return {
            ...state,
            aiResponse: `# 📄 PDF Generated Successfully

**${data.title}**

⬇️ [Download PDF](${downloadUrl})

⏳ Link expires in 10 minutes.`
        };

    } catch (err) {
        console.error(err.message);

        if (response) {
            console.error("Raw LLM Output:");
            console.error(response.content);
        }

        if (err.status === 429) {
            return {
                ...state,
                aiResponse: err?.data.message,
            };
        }
        return {
            ...state,
            aiResponse: `❌ Failed to generate PDF.

${err.message}`
        };
    }
};