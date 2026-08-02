import api from "../../utils/axios";

export const createConversation = async () => {
    const response = await api.post("/api/v1/chat/create-conversation");
    return response.data;
}

export const getConversations = async () => {
    const response = await api.get("/api/v1/chat/get-conversations");
    return response.data;
}

export const updateConversations = async (conversationId, title) => {
    const response = await api.put("/api/v1/chat/update-conversation", { conversationId, title });
    return response.data;
}