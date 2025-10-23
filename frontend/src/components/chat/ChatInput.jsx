import React, { useState, useRef, useEffect } from "react";
import { Send, Image } from "lucide-react";
import ChatImagePreview from "./ChatImagePreview";
import ChatCSVInput from "./ChatCSVInput";

const ChatInput = ({
  onSend,
  isLoading,
  disabled,
  currentImage,
  onImageSelect,
  onImageRemove,
  csvFile,
  onCsvSelect,
  onCsvRemove,
}) => {
  const [input, setInput] = useState("");
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((input.trim() || currentImage || csvFile) && !isLoading && !disabled) {
      onSend(input);
      setInput("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImageSelect(file);
    }
    e.target.value = null;
  };

  const handleImageRemoveInternal = () => {
    onImageRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const maxHeight = 160;
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        maxHeight
      )}px`;
    }
  }, [input]);

  const isSendDisabled =
    (!input.trim() && !currentImage && !csvFile) || isLoading || disabled;

  let placeholderText = "Type your message... (Shift+Enter for new line)";
  if (currentImage) {
    placeholderText = "Ask a question about the image...";
  } else if (csvFile) {
    placeholderText = "Ask for data analysis (e.g., 'Summarize the data')...";
  }

  return (
    <form onSubmit={handleSubmit} className="border-t bg-white p-4 shadow-xl">
      <div className="max-w-4xl mx-auto">
        <ChatCSVInput
          csvFile={csvFile}
          onCsvSelect={onCsvSelect}
          onCsvRemove={onCsvRemove}
          disabled={isLoading || disabled}
        />

        <ChatImagePreview
          imageUrl={currentImage}
          onRemove={handleImageRemoveInternal}
        />

        <div className="flex gap-2 items-end">
          <input
            type="file"
            ref={fileInputRef}
            accept=".png,.jpg,.jpeg"
            onChange={handleFileChange}
            disabled={isLoading || disabled || currentImage || csvFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            disabled={isLoading || disabled || currentImage || csvFile}
            className="p-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 disabled:opacity-50 transition-colors flex-shrink-0 shadow-md"
            title="Upload Image"
          >
            <Image className="w-5 h-5" />
          </button>

          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholderText}
              disabled={isLoading || disabled}
              rows={1}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed max-h-40 overflow-y-auto font-sans text-base"
            />
          </div>
          <button
            type="submit"
            disabled={isSendDisabled}
            className="px-4 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 flex-shrink-0 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </form>
  );
};

export default ChatInput;
