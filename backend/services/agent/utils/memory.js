import redis from "../../../shared/redis/redis.js";
import { getMessages } from "../utils/getMessages.js";

export const getMemory = async (conversationId) => {
    const key = `messages:${conversationId}`;
    const cached = await redis.get(key);

    if (cached) {
        return JSON.parse(cached);
    }
    
    const messages = await getMessages(conversationId);
    await redis.set(key, JSON.stringify(messages), 'EX', 24*60*60); // Cache for 1 day
    return messages;
};

export const addMessage = async (conversationId, role, content) => {
    const key = `messages:${conversationId}`;
    const cached = await redis.get(key);
    let messages = cached ? JSON.parse(cached) : [];
    const newMessage = { role, content };
    messages.push(newMessage);

    if (messages.length > 20) {
        messages.shift(); // Remove the oldest message
    }
    await redis.set(key, JSON.stringify(messages), 'EX', 24*60*60); // Cache for 1 day
    return newMessage;
};