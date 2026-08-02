import api from "../../utils/axios";

const getCurrentUser = async () => {
  try {
    const { data } = await api.get("/api/v1/me", {
      withCredentials: true,
    });
    return data;
  } catch (error) {
    console.error(
      "Error fetching current user:",
      error.response?.data || error.message,
    );
    return null;
  }
};

export default getCurrentUser;
