import Payment from "../models/payment.model.js";
import razorpay from "../config/razorpay.js";
import { PLANS } from "../config/plans.js";
import crypto from "crypto";
import axios from "axios";

export const createOrder = async (req, res) => {
    try {
        const { plan } = req.body;
        const userId = req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ message: "User ID missing from request" });
        }
        const selectedPlan = PLANS[plan];
        if (!selectedPlan) {
            return res.status(400).json({ message: "Invalid plan selected" });
        }
        const safeUserId = String(userId).slice(0, 12);
        const receipt = `rcpt_${safeUserId}_${Date.now().toString().slice(-6)}`;

        const order = await razorpay.orders.create({
            amount: selectedPlan.amount * 100, // amount in paise
            currency: "INR",
            receipt,
        });
        const payment = new Payment({
            userId,
            plan: selectedPlan.name,
            orderId: order.id,
            amount: selectedPlan.amount,
            credits: selectedPlan.credits,
            currency: order.currency,
            status: "created",
        });
        await payment.save();
        return res.status(201).json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            plan: selectedPlan,
        });
    } catch (error) {
        console.error('Billing createOrder error:', error.response?.data || error.message || error);
        return res.status(500).json({
            message: 'Internal Server Error',
            details: error.response?.data || error.message || String(error),
        });
    }
}

// verify payment and update user credits
export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const generatedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (generatedSignature !== razorpay_signature) {
            return res.status(400).json({ message: "payment verification failed" });
        }
        const payment = await Payment.findOne({ orderId: razorpay_order_id });
        if (!payment) {
            return res.status(404).json({ message: "Payment not found" });
        }

        if (payment.status !== "completed") {
            payment.status = "completed";
            payment.paymentId = razorpay_payment_id;
            await payment.save();
        }

        await axios.post(`${process.env.AUTH_SERVICE}/update-plan`, {
            userId: payment.userId,
            plan: payment.plan,
            credits: payment.credits,
        }, {
            headers: {
                Cookie: req.headers.cookie,
            },
            timeout: 10000,
        });

        return res.status(200).json({ message: "Payment verified and plan synced successfully" });

    } catch (error) {
        console.error("Billing verifyPayment error:", error.response?.data || error.message || error);
        return res.status(500).json({
            message: "Internal Server Error",
            details: error.response?.data || error.message || String(error),
        });
    }
}