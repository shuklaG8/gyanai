import redis from "../../../shared/redis/redis.js";

const Limits = {
    chat: 20,
    coding: 5,
    pdf: 5,
    pdfRag: 5,
    ppt: 5,
    image: 5,
    imageAnalyzer: 5,
    vision: 5,
    search: 5,
};

export const checkAgentLimit = async (userId, agent) => {
    if (!userId) {
        const error = new Error("Missing user context for rate limiting.");
        error.status = 401;
        error.data = {
            success: false,
            message: "Not authorized. Missing user session.",
        };
        throw error;
    }

    const normalizedAgent = typeof agent === "string" && agent.trim() ? agent.trim() : "chat";
    const max = Limits[normalizedAgent] || Limits["chat"];
    const key = `agent:${normalizedAgent}:user:${userId}`;
    const count = await redis.incr(key);
    if (count === 1) {
        await redis.expire(key, 60); // Set expiration to 1 minute
    }
    const ttl = await redis.ttl(key);

    if (count > max) {
        const minutes = Math.floor(ttl / 60);
        const seconds = (ttl % 60);
        const time = minutes > 0 ? `${minutes}m : ${seconds}s` : `${seconds}s`;

        const errorMessage = `You have exceeded the limit of ${max} requests for the ${normalizedAgent} agent. Please wait ${time} before trying again.`;
        const error = new Error(errorMessage);
        error.status = 429; // Too Many Requests
        error.data = {
            success: false,
            agent: normalizedAgent,
            limit: max,
            remainingTime: ttl,
            retryAfter: time,
            message: `You have exceeded the limit of ${max} requests for the ${normalizedAgent} agent. Please wait ${time} before trying again.`,
        };
        throw error;
    }
    return {
        remaining: max - count,
        limit: max,
    };
};