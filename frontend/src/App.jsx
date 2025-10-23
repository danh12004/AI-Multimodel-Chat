import React from "react";
import useChat from "./hooks/useChat";
import ChatContainer from "./components/chat/ChatContainer";

const App = () => {
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    currentImage,
    handleImageSelect,
    setCurrentImage,
    csvFile,
    handleCsvSelect,
    clearCsv,
  } = useChat();

  return (
    <ChatContainer
      messages={messages}
      isLoading={isLoading}
      error={error}
      onSendMessage={sendMessage}
      onClearMessages={clearMessages}
      currentImage={currentImage}
      onImageSelect={handleImageSelect}
      onImageRemove={() => setCurrentImage(null)}
      csvFile={csvFile}
      onCsvSelect={handleCsvSelect}
      onCsvRemove={clearCsv}
    />
  );
};

export default App;
