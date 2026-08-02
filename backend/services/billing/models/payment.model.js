import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
        },
        orderId: {
            type: String,
            required: true,
        },
        paymentId: {
            type: String,
            required: false,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            default: "INR",
        },
        credits: {
            type: Number,
            required: true,
        },
        plan: {
            type: String,
        },
        status: {
            type: String,
            enum: ["created", "completed", "failed"],
            default: "created",
        }
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Payment", paymentSchema);
