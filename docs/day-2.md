# **Day 2: Dark Mode Toggle + Chat Functionality & Animations**

## **Goal**

Implement a robust dark mode toggle using Tailwind CSS v4 (class-based via a custom variant) and add interactive chat functionality with message sending, loading states (typing indicator), and smooth animations.

## **Setup Instructions**

### **Prerequisites**

- Day 1 completed and running
- Node.js (v16+) and npm installed

### **Tailwind Dark Mode (Custom Variant)**

We are using the CSS-driven dark variant per Tailwind v4 docs so that `dark:*` utilities are applied whenever the `.dark` class is present earlier in the HTML tree.

**1. Update `src/index.css`:**

Add the custom variant and keep the base/utilities:

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@layer base {
  html,
  body,
  #root {
    @apply w-full h-full;
  }

  body {
    @apply bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  button {
    @apply transition-all duration-200 ease-in-out;
  }

  button:focus-visible {
    @apply outline-4 outline-offset-2 outline-blue-500;
  }
}

@layer utilities {
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
}

/* Message fade-in animation */
.animate-fade-in {
  animation: fadeIn 0.3s ease-in-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Typing indicator animation */
.animate-typing {
  animation: typing 1.4s infinite ease-in-out;
}
@keyframes typing {
  0%,
  60%,
  100% {
    opacity: 0.5;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-4px);
  }
}
```

**2. Tailwind Config (`tailwind.config.js`):**

We rely on the CSS variant approach only. Ensure `darkMode` is NOT set.

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f4f3ff",
          100: "#ede9fe",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        },
        success: "#10b981",
        warning: "#f59e0b",
        error: "#ef4444",
        info: "#3b82f6",
      },
      spacing: {
        xs: "0.25rem",
        sm: "0.5rem",
        md: "1rem",
        lg: "1.5rem",
        xl: "2rem",
        "2xl": "3rem",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          '"Roboto"',
          "sans-serif",
        ],
        mono: ['"Courier New"', "monospace"],
      },
    },
  },
  plugins: [],
};
```

## **Implementation Tasks**

### **Task 1: Dark Mode Toggle Hook**

File: `src/hooks/useDarkMode.js`

```javascript
import { useState, useEffect } from "react";

// Class-based dark mode toggle per Tailwind v4 docs
export default function useDarkMode() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);
  return { isDarkMode, toggleDarkMode };
}
```

### **Task 2: Update Header to Use Hook**

File: `src/components/Header.jsx`

```jsx
import useDarkMode from "../hooks/useDarkMode";

export default function Header() {
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            AI Editor
          </h1>
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </header>
  );
}
```

### **Task 3: ChatMessage Animations**

File: `src/components/ChatMessage.jsx`

```jsx
export default function ChatMessage({ message, isLoading = false }) {
  const isUser = message.role === "user";
  return (
    <div
      className={`flex gap-3 ${
        isUser ? "flex-row-reverse" : ""
      } animate-fade-in`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser
            ? "bg-primary-500 text-white"
            : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
        }`}
      >
        {isUser ? "👤" : "🤖"}
      </div>
      <div
        className={`max-w-xs px-4 py-2 rounded-lg ${
          isUser
            ? "bg-primary-500 text-white rounded-br-none"
            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-none"
        }`}
      >
        {isLoading ? (
          <div className="flex gap-1 py-1">
            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-typing" />
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-typing"
              style={{ animationDelay: "0.2s" }}
            />
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-typing"
              style={{ animationDelay: "0.4s" }}
            />
          </div>
        ) : (
          <p className="text-sm">{message.content}</p>
        )}
      </div>
    </div>
  );
}
```

### **Task 4: Functional ChatSidebar**

File: `src/components/ChatSidebar.jsx`

```jsx
import { useState, useRef, useEffect } from "react";
import ChatMessage from "./ChatMessage";

export default function ChatSidebar({ messages, isLoading, onSendMessage }) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = () => {
    const text = input.trim();
    if (text) {
      onSendMessage(text);
      setInput("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col m-6 h-full bg-white dark:bg-gray-800 rounded-lg">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isLoading && (
          <ChatMessage
            message={{ id: "typing", role: "assistant", content: "" }}
            isLoading={true}
          />
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 p-4 shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Shift+Enter for new line)"
            className="flex-1 p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
            rows="1"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium text-sm transition-colors shrink-0 whitespace-nowrap ${
              !input.trim() || isLoading
                ? "opacity-50 cursor-not-allowed"
                : "cursor-pointer"
            }`}
          >
            {isLoading ? "⏳ Sending..." : "➤ Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
```

### **Task 5: Lift Chat State to App**

File: `src/App.jsx`

```jsx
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

  const handleEditorChange = (newContent) => setEditorContent(newContent);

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
```

## **Summary of Day 2 Work**

- Implemented class-based dark mode toggle using Tailwind v4 custom variant
- Created `useDarkMode` hook with localStorage persistence
- Wired header toggle and icon feedback (sun/moon)
- Implemented chat send flow with message state
- Added loading state with typing indicator
- Added fade-in animations for messages
- Auto-scroll to latest messages

## **Next Steps**
On **Day 3**, we'll:
- Selection detection in the editor
- Floating toolbar implementation