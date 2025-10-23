import React from "react";
import { Trash2, AlertCircle } from "lucide-react";
import ChatHistory from "./ChatHistory";
import ChatInput from "./ChatInput";
import { API_BASE_URL } from "../../services/api";

const ChatContainer = ({
  messages,
  isLoading,
  error,
  onSendMessage,
  onClearMessages,
  currentImage,
  onImageSelect,
  onImageRemove,
  csvFile,
  onCsvSelect,
  onCsvRemove,
}) => {
  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-lg z-10">
        <div>
          <h1 className="text-2xl font-extrabold text-indigo-700">
            Gemini Chat Interface
          </h1>
          <p className="text-sm text-gray-500">
            A responsive chat using React and Tailwind CSS
          </p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={onClearMessages}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-wait"
          >
            <Trash2 className="w-4 h-4" />
            Clear Chat
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 p-4 mx-6 mt-4 rounded-lg shadow-md z-10">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-red-800">Connection Error</p>
              <p className="text-sm text-red-700 mt-1">
                {error}. Please ensure your backend is running on **
                {API_BASE_URL}**.
              </p>
            </div>
          </div>
        </div>
      )}

      <ChatHistory messages={messages} isLoading={isLoading} />

      <ChatInput
        onSend={onSendMessage}
        isLoading={isLoading}
        disabled={false}
        currentImage={currentImage}
        onImageSelect={onImageSelect}
        onImageRemove={onImageRemove}
        csvFile={csvFile}
        onCsvSelect={onCsvSelect}
        onCsvRemove={onCsvRemove}
      />
    </div>
  );
};

export default ChatContainer;
