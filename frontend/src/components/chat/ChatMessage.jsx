import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { User, Bot } from "lucide-react";

const ChatMessage = ({ message }) => {
  const isUser = message.role === "user";
  const timestamp = new Date(message.timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  let botImageSrc = null;
  let mainContent = message.content;
  let isBotImage = false;
  let isBotError = false;
  let botStructuredOutput = null;
  let introductoryText = "";

  if (!isUser) {
    try {
      const content = JSON.parse(message.content);
      if (content.type === "image_base64" && content.data) {
        isBotImage = true;
        botImageSrc = `data:image/png;base64,${content.data}`;
        mainContent = content.caption || "Generated chart";
        const isVietnamese = (content.caption || "")
          .toLowerCase()
          .includes("biểu đồ");

        introductoryText = isVietnamese
          ? "Dựa trên yêu cầu của bạn, tôi đã tạo biểu đồ phân tích dữ liệu sau:"
          : "Based on your request, I generated the following data analysis chart:";
      } else if (content.error) {
        isBotError = true;
        mainContent = content.error;
        introductoryText =
          "Rất tiếc, đã xảy ra lỗi trong quá trình phân tích dữ liệu:";
      } else if (content.type === "final_text_output") {
        botStructuredOutput = content;
        mainContent = "";
      } else {
        mainContent = message.content;
      }
    } catch (e) {
      mainContent = message.content;
    }
  }

  let botContentToDisplay;

  if (isBotImage) {
    botContentToDisplay = (
      <div className="my-2">
        <p className="font-semibold text-gray-700 mb-3 whitespace-pre-wrap">
          {introductoryText}
        </p>
        <img
          src={botImageSrc}
          alt={mainContent}
          className="w-full max-h-96 object-contain rounded-lg shadow-lg border border-gray-200"
        />
        <p className="mt-2 text-sm italic text-gray-600">{mainContent}</p>
      </div>
    );
  } else if (isBotError) {
    botContentToDisplay = (
      <div className="my-2">
        <p className="font-semibold text-red-600 mb-2">{introductoryText}</p>
        <code className="block bg-red-50 p-3 rounded text-sm text-red-800 whitespace-pre-wrap">
          {mainContent}
        </code>
      </div>
    );
  } else if (botStructuredOutput) {
    const tableContent = botStructuredOutput.table_markdown || "";

    botContentToDisplay = (
      <div className="flex flex-col">
        {botStructuredOutput.intro && (
          <p className="font-semibold text-gray-900 m-0 pb-2 whitespace-pre-wrap">
            {botStructuredOutput.intro}
          </p>
        )}

        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => (
              <div className="overflow-x-auto mt-2 mb-0 border border-gray-300 rounded-lg shadow-sm m-0">
                <table className="min-w-full divide-y divide-gray-200 bg-white">
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th className="px-4 py-2 bg-indigo-50 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-200 last:border-r-0">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="px-4 py-2 text-sm text-gray-800 border-t border-gray-200 border-r border-gray-200 last:border-r-0">
                {children}
              </td>
            ),
            p: ({ children }) => <>{children}</>,
          }}
        >
          {tableContent}
        </ReactMarkdown>

        {botStructuredOutput.footer && (
          <p className="text-gray-700 mt-2 whitespace-pre-wrap">
            {botStructuredOutput.footer}
          </p>
        )}
      </div>
    );
  } else {
    botContentToDisplay = (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p className="m-0 last:mb-0 text-gray-900 whitespace-normal">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-inside space-y-0 my-1 pl-4 text-gray-900">
              {children}
            </ul>
          ),
          li: ({ children }) => (
            <li className="m-0 py-0 text-sm">{children}</li>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto mt-2 mb-0 border border-gray-300 rounded-lg shadow-sm m-0">
              <table className="min-w-full divide-y divide-gray-200 bg-white">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="px-4 py-2 bg-indigo-50 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-200 last:border-r-0">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2 text-sm text-gray-800 border-t border-gray-200 border-r border-gray-200 last:border-r-0">
              {children}
            </td>
          ),
          code: ({ inline, children }) =>
            inline ? (
              <code className="bg-gray-200 px-1 py-0.5 rounded text-sm text-gray-800">
                {children}
              </code>
            ) : (
              <pre className="text-gray-900 whitespace-pre-wrap my-2 text-sm p-2 bg-gray-50 rounded">
                {children}
              </pre>
            ),
        }}
      >
        {mainContent}
      </ReactMarkdown>
    );
  }

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg ${
          isUser ? "bg-indigo-500" : "bg-purple-500"
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5 text-white" />
        ) : (
          <Bot className="w-5 h-5 text-white" />
        )}
      </div>

      <div
        className={`flex-1 max-w-4xl ${isUser ? "text-right" : "text-left"}`}
      >
        <div
          className={`inline-block px-4 py-3 rounded-xl max-w-full ${
            isUser
              ? "bg-indigo-500 text-white rounded-tr-none shadow-md"
              : "bg-white text-gray-900 border border-gray-100 rounded-tl-none shadow-md"
          }`}
        >
          <div className="prose max-w-none text-left">
            {isUser && message.imageData && (
              <img
                src={message.imageData}
                alt="Uploaded by user"
                className="w-full max-h-64 object-contain rounded-lg mb-3 border border-indigo-400"
              />
            )}

            {isUser ? (
              <p className="text-white m-0 whitespace-pre-wrap">
                {message.content}
              </p>
            ) : (
              botContentToDisplay
            )}
          </div>
        </div>
        <div
          className={`text-xs text-gray-500 mt-1 px-1 ${
            isUser ? "pr-0" : "pl-0"
          }`}
        >
          {timestamp}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
