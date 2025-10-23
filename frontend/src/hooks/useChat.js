import { useState, useCallback } from "react";
import { chatAPI } from "../services/api";
import { fileToBase64 } from "../utils/fileUtils";
import { getCsvContent } from "../utils/csvUtils";

const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [currentImage, setCurrentImage] = useState(null);

  const [csvFile, setCsvFile] = useState(null);
  const [csvContent, setCsvContent] = useState(null);

  const handleCsvSelect = useCallback(async (source) => {
    setCsvFile(source);
    setCsvContent(null);
    setError(null);
    if (!source) return;

    try {
      const content = await getCsvContent(source);
      setCsvContent(content);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `CSV loaded successfully! File: **${
            source.name || source
          }**. ${
            content.length
          } characters. You can now ask questions about this dataset.`,
          timestamp: new Date().toISOString(),
          isData: true,
        },
      ]);
    } catch (err) {
      setError(err.message || "Failed to load CSV content.");
      setCsvFile(null);
    }
  }, []);

  const clearCsv = useCallback(() => {
    setCsvFile(null);
    setCsvContent(null);
  }, []);

  const handleImageSelect = useCallback(async (file) => {
    if (!file) {
      setCurrentImage(null);
      return;
    }
    try {
      const base64Data = await fileToBase64(file);
      setCurrentImage(base64Data);
      setError(null);
    } catch (err) {
      setError("Failed to process image file.");
      setCurrentImage(null);
    }
  }, []);

  const sendMessage = useCallback(
    async (messageText) => {
      const textToSend = messageText.trim();
      const imageToSend = currentImage;
      const csvToSend = csvContent; 

      if (!textToSend && !imageToSend && !csvToSend) return;

      const finalMessageText =
        textToSend ||
        (csvToSend
          ? "Analyze attached CSV data."
          : imageToSend
          ? "Describe attached image."
          : "");

      const userMessage = {
        role: "user",
        content: textToSend + (imageToSend ? " [Image Attached]" : ""),
        timestamp: new Date().toISOString(),
        imageData: imageToSend,
      };

      const historyForApi = messages
        .filter((msg) => !msg.isData)
        .map((msg) => {
          const contentString =
            typeof msg.content === "object" && msg.content !== null
              ? msg.content.content || msg.content.text || ""
              : msg.content;

          return {
            role: msg.role,
            content: contentString,
            timestamp: msg.timestamp,
          };
        });

      setMessages((prev) => [...prev, userMessage]);
      setCurrentImage(null);
      setIsLoading(true);
      setError(null);

      try {
        const response = await chatAPI.sendMessage(
          finalMessageText,
          historyForApi,
          imageToSend,
          csvToSend
        );

        const assistantMessage = {
          role: "assistant",
          content: response.message,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        setError(err.message || "An unknown error occurred during API call.");
        setMessages((prev) => prev.filter((msg) => msg !== userMessage));
      } finally {
        setIsLoading(false);
      }
    },
    [messages, currentImage, csvContent]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    setCurrentImage(null);
    setCsvFile(null);
    setCsvContent(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    currentImage,
    csvFile,
    csvContent,
    sendMessage,
    clearMessages,
    handleImageSelect,
    setCurrentImage,
    handleCsvSelect,
    clearCsv,
  };
};

export default useChat;
