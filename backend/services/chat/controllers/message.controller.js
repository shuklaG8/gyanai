import Message from "../models/message.model.js";
import mongoose from "mongoose";
import Artifact from "../models/artifactSchema.model.js";
import File from "../models/fileSchema.model.js";

const isDbConnected = () => mongoose.connection.readyState === 1;

const toArtifactIds = async (artifacts = []) => {
    if (!Array.isArray(artifacts) || artifacts.length === 0) {
        return [];
    }

    const artifactIds = [];

    for (const artifact of artifacts) {
        if (typeof artifact === "string" && mongoose.Types.ObjectId.isValid(artifact)) {
            artifactIds.push(artifact);
            continue;
        }

        if (!artifact || typeof artifact !== "object") {
            continue;
        }

        const files = Array.isArray(artifact.files) ? artifact.files : [];
        const fileIds = [];

        for (const file of files) {
            if (typeof file === "string" && mongoose.Types.ObjectId.isValid(file)) {
                fileIds.push(file);
                continue;
            }

            if (!file || typeof file !== "object") {
                continue;
            }

            const savedFile = await File.create({
                name: typeof file.name === "string" ? file.name : "untitled.txt",
                content: typeof file.content === "string" ? file.content : "",
            });
            fileIds.push(savedFile._id);
        }

        const savedArtifact = await Artifact.create({
            id: Number.isFinite(artifact.id) ? artifact.id : Date.now(),
            type: typeof artifact.type === "string" ? artifact.type : "code",
            title: typeof artifact.title === "string" ? artifact.title : "Generated Artifact",
            files: fileIds,
        });

        artifactIds.push(savedArtifact._id);
    }

    return artifactIds;
};

export const saveMessage = async (req, res) => {
    try {
        if (!isDbConnected()) {
            return res.status(503).json({ message: "Chat database is currently unavailable" });
        }
        const { conversationId, role, content, images, artifacts } = req.body;
        if (!conversationId) {
            return res.status(400).json({ message: "conversationId is required" });
        }
        const artifactIds = await toArtifactIds(artifacts);
        const savedMessage = await Message.create({
            conversationId,
            role,
            content,
            images,
            artifacts: artifactIds,
        });
        return res.status(201).json(savedMessage);
    } catch (error) {
        console.error("Error saving message:", error);
        return res.status(500).json({ message: "Failed to save message", error: error.message });
    }
}

// Get all messages for a conversation
export const getMessages = async (req, res) => {
    try {
        if (!isDbConnected()) {
            return res.status(503).json({ message: "Chat database is currently unavailable" });
        }
        const { conversationId } = req.params;
        if (!conversationId) {
            return res.status(400).json({ message: "conversationId is required" });
        }

        const messages = await Message.find({
            conversationId,
        })
            .populate({
                path: "artifacts",
                populate: {
                    path: "files",
                },
            })
            .sort({ createdAt: 1 });
        return res.status(200).json(messages);
    }
    catch (error) {
        console.error("Error fetching messages:", error);
        return res.status(500).json({ message: "Failed to fetch messages", error: error.message });
    }
}