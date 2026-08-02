export const getCurrentUser = async (req, res) => {
  try {
    return res.status(200).json({
      user: req.user,
      success: true,
    });
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
