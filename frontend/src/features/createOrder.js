import api from "../../utils/axios";

export const createOrder = async (plan) => {
    try {
        const response = await api.post("/api/v1/billing/create-order", { plan });
        return response.data;
    } catch (error) {
        console.error("Error creating order:", error);
        throw error;
    }
};

// verify payment
export const verifyPayment = async (payload) => {
    try {
        const response = await api.post("/api/v1/billing/verify-payment", payload);
        return response.data;
    } catch (error) {
        console.error("Error verifying payment:", error);
        throw error;
    }
};
