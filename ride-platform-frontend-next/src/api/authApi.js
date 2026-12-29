import axiosInstance from "./axiosInstance";

export const authApi = {
  register: async (userData) => {
    try {
      const response = await axiosInstance.post("/auth/register", userData);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    }
  },

  login: async (userData) => {
    try {
      const response = await axiosInstance.post("/auth/login", userData);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Login failed. Check your credentials."
      );
    }
  },

  changePassword: async (passwordData) => {
    const response = await axiosInstance.put(
      "/auth/change-password",
      passwordData
    );
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await axiosInstance.put("/auth/profile", profileData);
    return response.data;
  },

  forgotPassword: async (email) => {
    try {
      const response = await axiosInstance.post("/auth/forgotpassword", {
        email,
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Failed to send reset link. Please try again."
      );
    }
  },

  resetPassword: async (token, password) => {
    try {
      const response = await axiosInstance.put(
        `/auth/resetpassword/${token}`,
        { password }
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Invalid or expired token. Please request a new link."
      );
    }
  },
};
