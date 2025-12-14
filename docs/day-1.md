# **Day 1: Editor + Chat UI Skeleton (Part 1)**

## **Goal**

Build the foundational UI for an AI-powered editor with a chat sidebar. Focus on layout, basic styling, and component structure. No AI integration or interactivity yet.

## **Setup Instructions**

### **Prerequisites**

- Node.js (v16+) installed
- npm or yarn package manager

### **Initial Project Setup**

If starting fresh, initialize the project:

```bash
npm create vite@latest AiEditorV2 -- --template react
cd AiEditorV2
npm install
```

### **Install Tailwind CSS**

Tailwind is already installed. Verify and complete setup:

```bash
npm install -D @tailwindcss/vite
```

### **Configure Tailwind**

**1. Create `tailwind.config.js` in project root:**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Custom color palette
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
  darkMode: "class",
  plugins: [],
};
```

**2. Update `vite.config.js`:**

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss(), react()],
});
```

### **Configure CSS Files**

**1. Update `src/index.css`:**

Replace entire content with:

```css
@import "tailwindcss";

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
```

**2. Clear `src/App.css`:**

Replace entire content with:

```css
/* App-specific styles will be added as needed */
/* Using Tailwind classes in components for styling */
```

## **Implementation Tasks**

### **Task 1: Create Header Component**

File: `src/components/Header.jsx`

```jsx
export default function Header() {
  const toggleDarkMode = () => {
    document.documentElement.classList.toggle("dark");
  };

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
            🌙
          </button>
        </div>
      </div>
    </header>
  );
}
```

### **Task 2: Create Editor Component**

File: `src/components/Editor.jsx`

```jsx
import { useRef, useEffect } from "react";

export default function Editor({ content, onChange }) {
  const editorRef = useRef(null);

  // Keep editor content in sync with prop
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerText !== content) {
      editorRef.current.innerText = content;
    }
  }, [content]);

  const handleInput = (e) => {
    onChange(e.currentTarget.innerText);
  };

  return (
    <div className="flex flex-col h-full">
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        className="flex-1 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-primary-500 resize-none overflow-y-auto"
        role="textbox"
        aria-label="Text editor"
      />
    </div>
  );
}
```

### **Task 3: Create ChatMessage Component**

File: `src/components/ChatMessage.jsx`

```jsx
export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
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
        <p className="text-sm">{message.content}</p>
      </div>
    </div>
  );
}
```

### **Task 4: Create ChatSidebar Component**

File: `src/components/ChatSidebar.jsx`

```jsx
import ChatMessage from "./ChatMessage";

export default function ChatSidebar() {
  // Static messages for UI display only
  const messages = [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your AI assistant. Select text in the editor for quick actions or chat with me below.",
    },
  ];

  return (
    <div className="flex flex-col m-6 h-full bg-white dark:bg-gray-800 rounded-lg">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
      </div>

      {/* Input Area - Non-functional on Day 1 */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            placeholder="Type a message..."
            className="flex-1 p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
            rows="1"
          />
          <button className="px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium text-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
```

### **Task 5: Update App.jsx**

File: `src/App.jsx`

```jsx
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
```

### **Task 6: Update main.jsx**

File: `src/main.jsx`

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

## **Summary of Day 1 Work**

- Set up project with Vite, React, and Tailwind CSS
- Created `Header` component with basic dark mode toggle (UI only, no persistence)
- Created `Editor` component with contentEditable functionality
- Created `ChatMessage` component for displaying messages
- Created `ChatSidebar` component with static UI (no functionality)
- Updated `App.jsx` to integrate components with basic editor state
- Styled components using Tailwind CSS for clean layout
- **Note:** Chat functionality, animations, and loading states are **NOT** implemented yet

## **Next Steps**

On **Day 2**, we'll:

- Implement chat message state management and send functionality
- Add loading states and animations for messages
- Create `useDarkMode` hook with localStorage persistence
- Implement proper dark mode toggle with state management
- Fine-tune responsive design for mobile
