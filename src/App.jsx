import { useState } from "react";
import Editor from "./components/Editor";
import ChatSidebar from "./components/ChatSidebar";
import Header from "./components/Header";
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

  const handleSendMessage = (text) => {
    const userMessage = { id: Date.now(), role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          "This is a placeholder response. Real AI integration comes later!",
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 800);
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
