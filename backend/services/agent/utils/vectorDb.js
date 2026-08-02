import { QdrantVectorStore } from "@langchain/qdrant";
import { embeddings } from "./embedding.js";
import dotenv from "dotenv";
dotenv.config();

export const vectorStore = async (docs, collection) => {
    const options = {
        url: process.env.QDRANT_URL,
        apiKey: process.env.QDRANT_API_KEY,
        collectionName: collection,
    };

    if (Array.isArray(docs) && docs.length > 0) {
        return await QdrantVectorStore.fromDocuments(docs, embeddings, options);
    }

    return await QdrantVectorStore.fromExistingCollection(embeddings, options);
}