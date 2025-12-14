import { useState } from "react";
import Editor from "./components/Editor";
import ChatSidebar from "./components/ChatSidebar";
import Header from "./components/Header";
import "./index.css";

function App() {
  const [editorContent, setEditorContent] = useState("Start typing here...");

  const handleEditorChange = (newContent) => {
    setEditorContent(newContent);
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
          <ChatSidebar />
        </div>
      </div>
    </div>
  );
}

export default App;
