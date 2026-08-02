import express from "express";
import dotenv from "dotenv";
import router from "./routes/agent.route.js";
dotenv.config();

const port = process.env.PORT || 5000;

const app = express();

app.use(express.json());

app.use("/", router);

app.use((err, req, res, next) => {
  console.log(err);

  if(err.status) {
    return res.status(err.status).json(err.data);
  }

  return res.status(500).json({ error: err.message || "Internal Server Error" });
});

app.get("/", (req, res) => {
  res.send("Hello from Agent");
});

app.listen(port, () => {
  console.log(`Agent server is running on port http://localhost:${port}`);
});
