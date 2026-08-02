import express from "express";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import cors from "cors";
import cookieParser from "cookie-parser";
import { getCurrentUser } from "./controllers/user.controller.js";
import { protect } from "./middleware/auth.middleware.js";
import { proxyWithHeader } from "./utils/proxyWithHeader.js";
import morgan from "morgan";
dotenv.config();

const port = process.env.PORT || 5000;

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(cookieParser());
app.use("/api/v1/auth", proxy(process.env.AUTH_SERVICE));
app.use("/api/v1/chat", protect, proxyWithHeader(process.env.CHAT_SERVICE));
app.use("/api/v1/agent", protect, proxyWithHeader(process.env.AGENT_SERVICE));
app.use("/api/v1/billing", protect, proxyWithHeader(process.env.BILLING_SERVICE));
app.use("/api/v1/me", protect, getCurrentUser);

app.get("/", (req, res) => {
  res.send("Hello from Gateway");
});

app.listen(port, () => {
  console.log(`Gateway server is running on port http://localhost:${port}`);
});
