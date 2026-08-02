import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import router from "./routes/auth.route.js";
dotenv.config();

const port = process.env.PORT || 5000;

connectDB();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/", router);

app.get("/", (req, res) => {
  res.send("Hello from Auth Service");
});

app.listen(port, () => {
  console.log(`Auth service is running on port http://localhost:${port}`);
});
