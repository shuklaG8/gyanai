import { getAuth } from "firebase-admin/auth";
import { app } from "../config/firebase.js";
import User from "../models/user.model.js";
import crypto from "crypto";
import redis from "../../../shared/redis/redis.js";

const sessionCookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const syncSessionCache = async (user) => {
  try {
    const sessionId = await redis.get(`user-session-${user?._id}`);
    if (!sessionId) {
      return;
    }

    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
      }),
      "EX",
      7 * 24 * 60 * 60
    );
  } catch (cacheError) {
    // Do not fail billing/auth flow if Redis session refresh fails.
    console.error("Session cache sync failed:", cacheError?.message || cacheError);
  }
};

export const login = async (req, res) => {
  try {
    const { token } = req.body;

    const decoded = await getAuth(app).verifyIdToken(token);
    let user = await User.findOne({ firebaseUID: decoded.uid });

    if (!user) {
      user = await User.create({
        firebaseUID: decoded.uid,
        email: decoded.email,
        name: decoded.name,
        avatar: decoded.picture,
      });
    }

    const sessionId = crypto.randomUUID();
    await redis.set(
      `user-session-${user?._id}`,
      sessionId
    );

    await redis.set(
      `session:${sessionId}`,
      JSON.stringify({
        userId: user?._id,
        name: user?.name,
        email: user?.email,
        avatar: user?.avatar,
        plan: user?.plan,
        credits: user?.credits,
        totalCredits: user?.totalCredits,
        planExpiresAt: user?.planExpiresAt,
      }),
      "EX",
      7 * 24 * 60 * 60,
    );

    res.cookie("session", sessionId, sessionCookieOptions);

    return res.status(200).json({ message: "Login successful", user });
  } catch (error) {
    res.status(500).json({ message: "Error occurred while logging in" });
    console.error("Login error:", error);
  }
};

// logout controller
export const logout = async (req, res) => {
  try {
    const sessionId = req.cookies?.session;
    if (!sessionId) {
      res.clearCookie("session", sessionCookieOptions);
      return res.status(200).json({ message: "Logout successful" });
    }
    await redis.del(`session:${sessionId}`);
    res.clearCookie("session", sessionCookieOptions);
    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ message: "Error occurred while logging out" });
    console.error("Logout error:", error);
  }
};

// update user credits
export const updateUserPayment = async (req, res) => {
  try {
    const { userId, plan, credits } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.plan = plan;
    user.credits += credits;
    user.totalCredits += credits;
    user.planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Set plan expiration to 30 days from now
    await user.save();

    await syncSessionCache(user);

    return res.status(200).json({ message: "User plan and credits updated successfully" });
  } catch (error) {
    console.error("Update user payment error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


// deduct user credits
export const deductCredits = async (req, res) => {

  try {
    const { userId, agent } = req.body;
    const COST = {
      chat: 1,
      search: 5,
      coding: 10,
      pdf: 10,
      ppt: 10,
      image: 10,
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const requiredCredits = COST[agent] || 1;
    if (user.credits < requiredCredits) {
      return res.status(400).json({ message: "Insufficient credits" });
    }

    user.credits -= requiredCredits;
    await user.save();

    await syncSessionCache(user);

    return res.status(200).json({ message: "User plan and credits updated successfully" });

  } catch (error) {
    console.error("Deduct credits error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}