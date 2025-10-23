import React, { useEffect, useRef } from "react";
import { MessageSquare, Bot } from "lucide-react";
import ChatMessage from "./ChatMessage";
import Loading from "../common/Loading";
import { API_BASE_URL } from "../../services/api";

const ChatHistory = ({ messages, isLoading }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 p-8">
        <div className="text-center">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-30 text-indigo-500" />
          <p className="text-xl font-semibold text-gray-600">
            Start Your Conversation
          </p>
          <p className="text-sm mt-2">
            Ask a question, submit an image, or start a new task!
          </p>
          <p className="text-xs mt-1 text-gray-400">
            Backend API must be running on {API_BASE_URL}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-6">
        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <Loading />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ChatHistory;
