import axiosInstance from "./axiosInstance";

export const rideApi = {
  createRide: async (rideData) => {
    const response = await axiosInstance.post("/rides", rideData);
    return response.data;
  },

  getRides: async () => {
    const response = await axiosInstance.get("/rides");
    return response.data;
  },

  getRideById: async (id) => {
    const response = await axiosInstance.get(`/rides/${id}`);
    return response.data;
  },

  getUserRides: async () => {
    const response = await axiosInstance.get("/rides/my-rides");
    return response.data;
  },

  updateRide: async (id, updatedData) => {
    // Requires the MongoDB _id, not the roomCode
    const response = await axiosInstance.put(`/rides/${id}`, updatedData);
    return response.data;
  },

  deleteRide: async (id) => {
    // Requires the MongoDB _id
    const response = await axiosInstance.delete(`/rides/${id}`);
    return response.data;
  },

  joinRide: async (roomCode) => {
    const response = await axiosInstance.post(`/rides/${roomCode}/join`, {});
    return response.data;
  },

  leaveRide: async (roomCode) => {
    const response = await axiosInstance.post(`/rides/${roomCode}/leave`, {});
    return response.data;
  },
};
