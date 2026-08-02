import fs from "fs";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { vectorStore } from "../utils/vectorDb.js";
import { getModel } from "../utils/llm.model.js";
import { deductCredits } from "../utils/deduct.credit.js";
import { checkAgentLimit } from "../config/agent.limit.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

export const PdfRagAgent = async (state) => {
    await checkAgentLimit(state.userId, "pdfRag");
    try {
        const buffer = fs.readFileSync(state.file.path);
        const pdf = new PDFParse({
            data: buffer,
        });
        const result = await pdf.getText();
        const text = result.text || "No text found in the PDF.";

        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });

        const docs = await splitter.createDocuments([text]);
        const collectionName = `pdf_${Date.now()}`;

        const store = await vectorStore(docs, collectionName);

        const relevantDocs = await store.similaritySearch(state.prompt, 5);

        const context = relevantDocs.map(doc => doc.pageContent).join("\n\n");

        const llm = await getModel("pdfRag");

        const messages = [
            new SystemMessage(`
                You are GyanAI PDF Assistant Agent.
                Rules:
                - Answer Only from the provided PDF context.
                - Never make up information.
                - If the answer is not in the context, respond with "I don't know."
                - Use Markdown formatting when helpful.
                - Keep responses concise and clear.
                `),
            new HumanMessage(
                `
                    Context: ${context}
                    Question: ${state.prompt}
                    `
            )
        ]

        const response = await llm.invoke(messages);
        await deductCredits(state.userId, "pdfRag");
        return {
            ...state,
            aiResponse: response.content,
        };



    } catch (error) {
        console.error("Error in PdfRagAgent:", error?.message || error);
        if (error.status === 429) {
            return {
                ...state,
                aiResponse: error?.data.message,
            };
        }
        return {
            ...state,
            aiResponse: "An error occurred while processing the PDF.",
        }
    }

    finally {
        fs.unlinkSync(state.file.path);
    }
}
