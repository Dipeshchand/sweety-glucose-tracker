
import api from "./api";

// Get glucose readings with pagination
export const getReadings = async (page = 1, limit = 10) => {
  const response = await api.get("/readings", {
    params: { page, limit },
  });

  return response.data;
};

export const createReading = async (readingData) => {
  const response = await api.post("/readings", readingData);
  return response.data;
};

export const updateReading = async (id, readingData) => {
  const response = await api.put(`/readings/${id}`, readingData);
  return response.data;
};

export const deleteReading = async (id) => {
  const response = await api.delete(`/readings/${id}`);
  return response.data;
};

export const getDailyReport = async (date) => {
  const response = await api.get("/reports/daily", {
    params: { date },
  });

  return response.data;
};
