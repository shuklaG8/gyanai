import express from "express";
import {
    getConversations,
    createConversation,
    updateConversation,
} from "../controllers/chat.controller.js";
import {
    saveMessage,
    getMessages,
} from "../controllers/message.controller.js";

const router = express.Router();

router.post("/create-conversation", createConversation);
router.get("/get-conversations", getConversations);
router.put("/update-conversation", updateConversation);
router.post("/save-message", saveMessage);
router.get("/get-messages/:conversationId", getMessages);

export default router;
