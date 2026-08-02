import mongoose from "mongoose";
import dns from "node:dns";

const connectWithOptions = () =>
  mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

const connectDB = async () => {
  try {
    const conn = await connectWithOptions();
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error?.syscall === "querySrv" && error?.code === "ECONNREFUSED") {
      try {
        const fallbackServers = (process.env.MONGO_DNS_SERVERS || "8.8.8.8,1.1.1.1")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);

        dns.setServers(fallbackServers);
        console.warn("Retrying MongoDB connection using fallback DNS servers:", fallbackServers.join(", "));

        const retryConn = await connectWithOptions();
        console.log(`MongoDB Connected: ${retryConn.connection.host}`);
        return;
      } catch (retryError) {
        console.error("MongoDB retry with fallback DNS failed:", retryError);
      }
    }

    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

export default connectDB;