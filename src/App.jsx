import { useState } from "react";
import { Toaster } from "react-hot-toast";
import Editor from "./components/Editor";
import ChatSidebar from "./components/ChatSidebar";
import Header from "./components/Header";
import { generateChatResponse } from "./lib/gemini";
import "./index.css";

function App() {
  const [editorContent, setEditorContent] = useState("Start typing here...");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your AI assistant. Select text in the editor for quick actions or chat with me below.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleEditorChange = (newContent) => {
    setEditorContent(newContent);
  };

  const handleSendMessage = async (text) => {
    const userMessage = { id: Date.now(), role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Get all messages including the new user message
      const messagesForAPI = [...messages, userMessage];
      const response = await generateChatResponse(messagesForAPI);

      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: response,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: `Sorry, I encountered an error. Please try again.`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Check if dark mode is active
  const isDarkMode = document.documentElement.classList.contains("dark");

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      <Toaster
        position="bottom-left"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDarkMode ? "#1f2937" : "#ffffff",
            color: isDarkMode ? "#f9fafb" : "#1f2937",
            border: isDarkMode ? "1px solid #374151" : "1px solid #e5e7eb",
          },
          success: { duration: 3000 },
          error: { duration: 5000 },
        }}
      />
      <Header />
      <div className="flex-1 flex overflow-hidden">
        {/* Editor Section - 70% */}
        <div className="flex-7 flex flex-col p-6 gap-4 overflow-hidden">
          <Editor content={editorContent} onChange={handleEditorChange} />
        </div>

        {/* Chat Section - 30% */}
        <div className="flex-3 flex flex-col overflow-hidden border-l border-gray-200 dark:border-gray-700">
          <ChatSidebar
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
