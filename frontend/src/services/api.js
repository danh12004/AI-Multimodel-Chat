import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const chatAPI = {
  sendMessage: async (
    message,
    conversationHistory = [],
    imageData = null,
    csvContent = null 
  ) => {
    try {
      const response = await api.post("/api/chat/message", {
        message: message,
        conversation_history: conversationHistory,
        image_data: imageData,
        csv_content: csvContent,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.detail || "Failed to send message from API."
        );
      }
      throw new Error(
        "Network error. Please check your connection to the backend."
      );
    }
  },
};

export { chatAPI, API_BASE_URL };
