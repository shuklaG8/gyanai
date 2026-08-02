import api from "../../utils/axios";

export const getMessages = async (conversationId) => {
    const {data} = await api.get(`/api/v1/chat/get-messages/${conversationId}`);
    return data;
}