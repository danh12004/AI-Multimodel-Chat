import React, { useState, useRef } from "react";
import { Upload, X, FileText, Globe } from "lucide-react";

const ChatCSVInput = ({ csvFile, onCsvSelect, onCsvRemove, disabled }) => {
  const fileInputRef = useRef(null);
  const [urlInput, setUrlInput] = useState("");
  const [isUrlMode, setIsUrlMode] = useState(false);

  if (csvFile) {
    const fileName = csvFile.name || csvFile;
    return (
      <div className="flex items-center justify-between p-3 mb-3 bg-green-50 border border-green-300 rounded-xl shadow-md max-w-4xl mx-auto">
        <div className="flex items-center gap-3 text-green-800">
          <FileText className="w-5 h-5" />
          <span className="font-semibold text-sm">
            CSV Loaded:
            {fileName.length > 30
              ? fileName.substring(0, 27) + "..."
              : fileName}
          </span>
        </div>
        <button
          onClick={onCsvRemove}
          className="p-1 text-red-600 hover:text-red-800 transition-colors disabled:opacity-50"
          disabled={disabled}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    );
  }

  const handleUrlLoad = () => {
    if (urlInput.trim()) {
      onCsvSelect(urlInput.trim());
      setUrlInput("");
      setIsUrlMode(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleUrlLoad();
    }
  };

  return (
    <div className="flex justify-center mb-4 max-w-4xl mx-auto">
      {isUrlMode ? (
        <div className="flex gap-2 w-full" key="url-mode">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste raw CSV URL (e.g., GitHub raw link)"
            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            disabled={disabled}
          />
          <button
            type="button"
            onClick={handleUrlLoad}
            disabled={disabled || !urlInput.trim()}
            className="px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:bg-gray-300 transition-colors"
          >
             Load 
          </button>
          <button
            type="button"
            onClick={() => setIsUrlMode(false)}
            className="px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            disabled={disabled}
          >
            Cancel 
          </button>
        </div>
      ) : (
        <div className="flex gap-3 text-sm" key="upload-mode">
          <input
            type="file"
            ref={fileInputRef}
            accept=".csv"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) onCsvSelect(file);
              e.target.value = null;
            }}
            disabled={disabled}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            disabled={disabled}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <Upload className="w-4 h-4" /> Upload CSV File 
          </button>
          <button
            type="button"
            onClick={() => setIsUrlMode(true)}
            disabled={disabled}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <Globe className="w-4 h-4" /> Paste CSV URL
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatCSVInput;
