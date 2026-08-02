import { deductCredits } from "../utils/deduct.credit.js";
import { getModel } from "../utils/llm.model.js";
import { checkAgentLimit } from "../config/agent.limit.js";

const parseGeneratedFiles = (rawContent) => {
    const content = String(rawContent ?? "").trim();

    if (!content) {
        throw new Error("Empty model response.");
    }

    // Remove markdown code fences
    let normalized = content
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    // Extract the first JSON object
    const match = normalized.match(/\{[\s\S]*\}/);

    if (!match) {
        throw new Error("No JSON object found.");
    }

    const parsed = JSON.parse(match[0]);

    if (!Array.isArray(parsed.files)) {
        throw new Error("Missing 'files' array.");
    }

    // Validate every file
    parsed.files.forEach((file, index) => {
        if (
            typeof file.name !== "string" ||
            typeof file.content !== "string"
        ) {
            throw new Error(`Invalid file at index ${index}`);
        }
    });

    return parsed.files;
};

const buildArtifactTitle = (prompt, files = []) => {
    const cleanPrompt = String(prompt ?? "").replace(/\s+/g, " ").trim();
    if (cleanPrompt) {
        return cleanPrompt.length > 60 ? `${cleanPrompt.slice(0, 57)}...` : cleanPrompt;
    }

    const firstFileName = typeof files?.[0]?.name === "string" ? files[0].name.trim() : "";
    if (firstFileName) {
        return `Code: ${firstFileName}`;
    }

    return "Code Artifact";
};

const UNSPLASH_FALLBACKS = [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1528712306091-ed0763094c98?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80",
];

const replacePlaceholderImages = (files = []) => {
    const placeholderRegex = /(https?:\/\/)?(?:via\.placeholder\.com|placehold\.co|placekitten\.com|dummyimage\.com|loremflickr\.com|picsum\.photos|source\.unsplash\.com)[^"'\s)]+/gi;
    let imageIndex = 0;

    return files.map((file) => {
        const content = typeof file?.content === "string" ? file.content : "";
        if (!content) return file;

        const updatedContent = content.replace(placeholderRegex, () => {
            const url = UNSPLASH_FALLBACKS[imageIndex % UNSPLASH_FALLBACKS.length];
            imageIndex += 1;
            return url;
        });

        return {
            ...file,
            content: updatedContent,
        };
    });
};

export const codingAgent = async (state) => {
    await checkAgentLimit(state.userId, "coding");

    const intentLLM = await getModel("intent");
    const llm = await getModel("coding");

    const intentResponse = await intentLLM.invoke(`
You are an intent classifier.

Return ONLY one of these values.

CODE_GENERATION
CODE_REVIEW
CODE_EXPLAINATION
CODE_DEBUGGING
OPTIMIZATION
CONVERSATION
DOCUMENTATION

User Request:
${state.prompt}
`);

    const intent = String(intentResponse?.content ?? "").trim();

    if (intent === "CODE_GENERATION") {
        const prompt = `
You are GyanAI Coding Agent.

Generate the requested project.

Default Stack:
- HTML
- CSS
- JavaScript

Only use React / Next.js / Vue if the user explicitly asks.

Requirements:
- Responsive
- Modern UI
- CSS Variables
- Flexbox/Grid
- Smooth animations
- Clean folder structure
- Production-ready code
- If images are needed, use real Unsplash URLs (images.unsplash.com) only
- Do NOT use placeholder image services (placeholder.com, placehold.co, picsum, dummyimage, loremflickr)

Return ONLY ONE valid JSON object.

Do NOT:
- Add markdown
- Add \`\`\`
- Add explanations
- Add notes
- Add headings

The first character MUST be {
The last character MUST be }

Schema:

{
  "files": [
    {
      "name": "index.html",
      "content": "..."
    },
    {
      "name": "style.css",
      "content": "..."
    },
    {
      "name": "script.js",
      "content": "..."
    }
  ]
}

User Request:
${state.prompt}
`;

        const response = await llm.invoke(prompt);
        await deductCredits(state.userId, "coding");

        try {
            const parsedFiles = parseGeneratedFiles(response?.content);
            const generatedFiles = replacePlaceholderImages(parsedFiles);

            return {
                ...state,
                aiResponse: "Code generated successfully.",
                artifacts: [
                    {
                        id: Date.now(),
                        type: "code",
                        title: buildArtifactTitle(state.prompt, generatedFiles),
                        files: generatedFiles,
                    },
                ],
            };
        } catch (err) {
            if (err.status === 429) {
                return {
                    ...state,
                    aiResponse: err?.data.message,
                };
            }
            return {
                ...state,
                aiResponse:
                    "I couldn't generate valid project files. Please try again.",
                artifacts: [],
            };
        }
    }

    const response = await llm.invoke(`
The user's request is:

${intent}

Return Markdown only.

Never generate project files.

Use headings like:

# Overview

## Explanation

## Problems

## Improvements

## Best Practices

## Optimized Code (if needed)

User Request:

${state.prompt}
`);
    await deductCredits(state.userId, "coding");

    return {
        ...state,
        aiResponse: response?.content,
        artifacts: [],
    };
};