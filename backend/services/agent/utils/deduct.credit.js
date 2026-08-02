import axios from "axios";

export const deductCredits = async (userId, agent) => {
    try {
        const { data } = await axios.post(`${process.env.AUTH_SERVICE}/deduct-credits`, { userId, agent });
        return data;
    } catch (error) {
        const message = error?.response?.data?.message || error?.message || "Failed to deduct credits";
        console.error("Deduct credits request failed:", message);
        throw new Error(message);
    }
};