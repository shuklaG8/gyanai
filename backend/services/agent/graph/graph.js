import { StateGraph } from "@langchain/langgraph";
import { agentState } from "./state.js";
import { router } from "./router.agent.js";
import { chatAgent } from "../agents/chat.agent.js";
import { pdfAgent } from "../agents/pdf.agent.js";
import { visionAgent } from "../agents/vision.agent.js";
import { pptAgent } from "../agents/ppt.agent.js";
import { codingAgent } from "../agents/coding.agent.js";
import { searchAgent } from "../agents/search.agent.js";
import { PdfRagAgent } from "../agents/pdfRag.agent.js";
import { ImageAnalyzer } from "../agents/imageGen.agent.js";

const workflow = new StateGraph(agentState);

workflow.addNode("router", router);
workflow.addNode("chat", chatAgent);
workflow.addNode("pdf", pdfAgent);
workflow.addNode("vision", visionAgent);
workflow.addNode("ppt", pptAgent);
workflow.addNode("coding", codingAgent);
workflow.addNode("search", searchAgent);
workflow.addNode("pdfRag", PdfRagAgent);
workflow.addNode("imageAnalyzer", ImageAnalyzer);

workflow.addEdge("__start__", "router");

workflow.addConditionalEdges("router", (state) => {

    switch (state.agent) {
        case "pdf":
            return "pdf";
        case "vision":
            return "vision";
        case "ppt":
            return "ppt";
        case "coding":
            return "coding";
        case "search":
            return "search";
        case "pdfRag":
            return "pdfRag";
        case "imageAnalyzer":
            return "imageAnalyzer";
        default:
            return "chat";
    }
},
    {
        chat: "chat",
        pdf: "pdf",
        vision: "vision",
        ppt: "ppt",
        coding: "coding",
        search: "search",
        pdfRag: "pdfRag",
        imageAnalyzer: "imageAnalyzer"
    });

workflow.addEdge("search", "chat");
workflow.addEdge("chat", "__end__");
workflow.addEdge("pdf", "__end__");
workflow.addEdge("ppt", "__end__");
workflow.addEdge("coding", "__end__");
workflow.addEdge("vision", "__end__");
workflow.addEdge("pdfRag", "__end__");
workflow.addEdge("imageAnalyzer", "__end__");

export const graph = workflow.compile();