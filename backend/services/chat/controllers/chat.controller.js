import Conversation from "../models/conversation.model.js";
import mongoose from "mongoose";

const isDbConnected = () => mongoose.connection.readyState === 1;

export const createConversation = async (req, res) => {
    try {
        if (!isDbConnected()) {
            return res.status(503).json({ message: "Chat database is currently unavailable" });
        }
        const userId = req.headers['x-user-id'];
        console.log("User ID from headers:", userId);
        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }
        const conversation = await Conversation.create({ userId: userId });
        return res.status(201).json(conversation);
    } catch (error) {
        console.error("Error creating conversation:", error);
        return res.status(500).json({ message: "Failed to create conversation", error: error.message });
    }
}

// Get all conversations for a user
export const getConversations = async (req, res) => {
    try {
        if (!isDbConnected()) {
            return res.status(503).json({ message: "Chat database is currently unavailable" });
        }
        const userId = req.headers['x-user-id'];
        console.log("User ID from headers:", userId);
        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }
        const conversations = await Conversation.find({ userId: userId }).sort({ createdAt: -1 });
        return res.status(200).json(conversations);
    } catch (error) {
        console.error("Error fetching conversation:", error);
        return res.status(500).json({ message: "Failed to fetch conversation", error: error.message });
    }
}

// Update conversation title
export const updateConversation = async (req, res) => {
    try {
        if (!isDbConnected()) {
            return res.status(503).json({ message: "Chat database is currently unavailable" });
        }
        const { conversationId, title } = req.body;
        const conversation = await Conversation.findByIdAndUpdate(
            conversationId,
            { title },
            { returnDocument: "after" }
        );
        return res.status(200).json(conversation);
    } catch (error) {
        console.error("Error updating conversation:", error);
        return res.status(500).json({ message: "Failed to update conversation", error: error.message });
    }
}