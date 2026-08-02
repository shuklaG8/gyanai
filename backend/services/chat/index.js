import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import router from "./routes/chat.routes.js";
dotenv.config();

const port = process.env.PORT || 5000;

connectDB();

const app = express();
app.use(express.json());

app.use("/", router)

app.get("/", (req, res) => {
  res.send("Hello from Chat Service");
});

app.listen(port, () => {
  console.log(`Chat service is running on port http://localhost:${port}`);
});
