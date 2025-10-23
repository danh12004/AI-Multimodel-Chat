import React from "react";
import { XCircle } from "lucide-react";

const ChatImagePreview = ({ imageUrl, onRemove }) => {
  if (!imageUrl) return null;

  return (
    <div className="relative w-full max-w-xs p-3 bg-gray-100 rounded-xl shadow-inner border border-gray-300 mx-auto mb-3">
      <div className="text-xs font-semibold text-gray-600 mb-2">
        Image Preview
      </div>
      <img
        src={imageUrl}
        alt="Preview"
        className="w-full h-auto max-h-48 object-contain rounded-lg border border-gray-200"
      />
      <button
        onClick={onRemove}
        className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 p-1 bg-white rounded-full text-red-500 hover:text-red-700 shadow-md transition-colors"
        aria-label="Remove image"
      >
        <XCircle className="w-5 h-5" fill="currentColor" />
      </button>
    </div>
  );
};

export default ChatImagePreview;
