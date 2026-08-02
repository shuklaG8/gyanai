import redis from "../../shared/redis/redis.js";

export const protect = async (req, res, next) => {
  try {
    const sessionId = req?.cookies?.session;

    if (!sessionId) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const session = await redis.get(`session:${sessionId}`);

    if (!session) {
      return res
        .status(401)
        .json({ message: "Not authorized, session expired" });
    }

    req.user = JSON.parse(session);
    next();
  } catch (err) {
    res.status(401).json({ message: "Not authorized, token failed" });
    console.error(err);
  }
};
