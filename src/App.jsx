import { useState } from "react";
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
        content: `Error: ${error.message}. Make sure you've added VITE_GEMINI_API_KEY to .env.local`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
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
