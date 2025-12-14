# **Day 4: AI Integration (Chat + Toolbar Actions)**

## **Goal**

Integrate **Google Gemini API** to power the chat sidebar and floating toolbar. Users now get real AI responses instead of placeholders. Implement error handling, loading states, and prevent action spam with disabled toolbar buttons during processing.

## **Setup Instructions**

### **Prerequisites**

- Days 1–3 completed and working
- Node.js (v16+) and npm installed
- Free Google Gemini API key (no credit card required)

### **API Documentation**

Refer to the official Google Gemini API documentation:

- **Text Generation Guide:** https://ai.google.dev/gemini-api/docs/text-generation
- **JavaScript Quickstart:** https://ai.google.dev/gemini-api/docs/quickstart#javascript_1
- **Get API Key:** https://aistudio.google.com/app/apikey

## **Implementation Tasks**

### **Task 1: Install Google GenAI SDK**

Install the official Google GenAI library:

```bash
npm install @google/genai
```

### **Task 2: Set Up Environment Variables**

File: `.env.local`

```
VITE_GEMINI_API_KEY=your-api-key-here
```

**Steps:**

1. Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key
4. Paste into `.env.local` as shown above
5. Restart dev server (Vite reads `.env.local` on startup)

### **Task 3: Create Gemini API Utility**

File: `src/lib/gemini.js`

```javascript
/**
 * Gemini API utility using Google GenAI SDK
 * Calls Google Gemini API for chat and text editing actions
 */

import { GoogleGenAI } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn("VITE_GEMINI_API_KEY not set. Please add it to .env.local");
}

const client = new GoogleGenAI({
  apiKey: API_KEY,
});

/**
 * Call Gemini API with a prompt
 * @param {string} prompt - The user prompt
 * @returns {Promise<string>} - AI response text
 */
export async function callGemini(prompt) {
  if (!API_KEY) {
    throw new Error(
      "Gemini API key not configured. Please add VITE_GEMINI_API_KEY to .env.local"
    );
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.text;

    if (!text) {
      throw new Error("No response from Gemini API");
    }

    return text;
  } catch (error) {
    console.error("Gemini API error:", error);
    throw error;
  }
}

/**
 * Generate chat response
 * @param {Array} messages - Chat messages array
 * @returns {Promise<string>} - AI response
 */
export async function generateChatResponse(messages) {
  const conversationText = messages
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");

  const prompt = `You are a helpful AI assistant embedded in a text editor. Help the user with writing, editing, and answering questions about their text.

Conversation:
${conversationText}

Respond naturally and concisely. Keep responses under 200 words.`;

  return callGemini(prompt);
}

/**
 * Generate toolbar action suggestion
 * @param {string} actionId - Action ID (shorten, lengthen, fix-grammar, summarize)
 * @param {string} selectedText - The selected text to modify
 * @returns {Promise<string>} - AI-generated suggestion
 */
export async function generateActionSuggestion(actionId, selectedText) {
  let instruction = "";

  switch (actionId) {
    case "shorten":
      instruction =
        "Make this text as concise as possible while keeping the core meaning.";
      break;
    case "lengthen":
      instruction = "Expand this text with more detail and explanation.";
      break;
    case "fix-grammar":
      instruction =
        "Fix grammar, spelling, and punctuation errors. Keep the meaning the same.";
      break;
    case "summarize":
      instruction =
        "Summarize this text in 2-3 sentences, capturing the key points.";
      break;
    default:
      instruction = "Improve this text.";
  }

  const prompt = `${instruction}

Original text:
"""
${selectedText}
"""

Provide only the modified text, without explanations or quotes.`;

  return callGemini(prompt);
}
```

**Key Features:**

- Uses official `GoogleGenAI` SDK from `@google/genai`
- `callGemini()`: Core function that calls Gemini 2.5 Flash model
- `generateChatResponse()`: Formats multi-turn conversation for the chat sidebar
- `generateActionSuggestion()`: Tailors prompts for each toolbar action
- Error handling with descriptive messages

### **Task 4: Wire Chat to Gemini API**

File: `src/App.jsx`

```jsx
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
```

**Key Features:**

- `handleSendMessage()` now calls `generateChatResponse()` with full message history
- Displays real AI responses in chat
- Graceful error handling: if API fails, shows error message in chat
- `isLoading` state shows typing indicator while waiting for AI

### **Task 5: Wire Toolbar to Gemini API**

File: `src/components/Editor.jsx`

```jsx
import { useRef, useEffect, useState } from "react";
import FloatingToolbar from "./FloatingToolbar";
import useSelection from "../hooks/useSelection";
import { generateActionSuggestion } from "../lib/gemini";

export default function Editor({ content, onChange }) {
  const editorRef = useRef(null);
  const { selectedText, position, showToolbar, hideToolbar } =
    useSelection(editorRef);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Keep editor content in sync with prop
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerText !== content) {
      editorRef.current.innerText = content;
    }
  }, [content]);

  const handleInput = (e) => {
    onChange(e.currentTarget.innerText);
  };

  const handleAction = async (actionId, text) => {
    const t = text || selectedText || "";
    if (!t || isActionLoading) return;

    setIsActionLoading(true);
    try {
      const suggestion = await generateActionSuggestion(actionId, t);
      alert(
        `AI ${actionId} suggestion:\n\n${suggestion}\n\nDay 5: Preview modal will show here for confirm/replace.`
      );
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsActionLoading(false);
      hideToolbar();
    }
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
      {showToolbar && (
        <FloatingToolbar
          position={position}
          selectedText={selectedText}
          onAction={handleAction}
          onClose={hideToolbar}
          isLoading={isActionLoading}
        />
      )}
    </div>
  );
}
```

**Key Features:**

- `isActionLoading` state prevents multiple simultaneous toolbar action requests
- Early return: `if (!t || isActionLoading) return;` blocks spam clicks
- Passes `isLoading` prop to `FloatingToolbar` for button disabling
- Shows AI suggestion in alert (Day 5 will add modal)
- Error handling shows API errors to user

### **Task 6: Disable Toolbar Buttons During Action**

File: `src/components/ToolbarButton.jsx`

```jsx
export default function ToolbarButton({
  icon,
  label,
  onClick,
  disabled = false,
}) {
  return (
    <button
      className={`flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-xs font-medium text-gray-900 dark:text-gray-100 transition-all ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
      }`}
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()}
      disabled={disabled}
      title={label}
    >
      <span className="text-sm">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
```

**Key Features:**

- `disabled` prop controls button state
- Visual feedback: `opacity-50` + `cursor-not-allowed` when disabled
- Conditional hover styles: only apply when enabled
- Prevents clicks entirely with HTML `disabled` attribute

### **Task 7: Update FloatingToolbar to Pass isLoading**

File: `src/components/FloatingToolbar.jsx` (key change)

```jsx
export default function FloatingToolbar({
  position,
  selectedText,
  onAction,
  onClose,
  isLoading = false,
}) {
  const actions = [
    { id: "shorten", label: "Shorten", icon: "✂️" },
    { id: "lengthen", label: "Lengthen", icon: "📏" },
    { id: "fix-grammar", label: "Fix Grammar", icon: "✍️" },
    { id: "summarize", label: "Summarize", icon: "🧠" },
  ];

  const handleAction = (actionId) => {
    if (isLoading) return;
    onAction(actionId, selectedText);
  };

  // ... rest of component
  {
    actions.map((action) => (
      <ToolbarButton
        key={action.id}
        icon={action.icon}
        label={action.label}
        onClick={() => handleAction(action.id)}
        disabled={isLoading}
      />
    ));
  }
}
```

**Key Feature:**

- Receives `isLoading` prop from Editor
- Passes `disabled={isLoading}` to each ToolbarButton
- Double safety: both component-level and button-level disable checks

## **Summary of Day 4 Work**

- **Google Gemini API Integration:** Used official `@google/genai` SDK following Google's quickstart guide
- **Chat AI:** Real multi-turn conversations powered by Gemini 2.5 Flash
- **Toolbar AI:** Smart action-specific prompts (Shorten, Lengthen, Fix Grammar, Summarize)
- **Loading States:** Chat shows typing indicator; toolbar buttons disable during processing
- **Error Handling:** Graceful fallbacks with user-friendly error messages
- **Action Spam Prevention:** `isActionLoading` state + disabled buttons prevent rapid-fire requests

## **Next Steps (Day 5)**

- **Preview Modal:** Replace alert with a beautiful modal showing original vs. AI-suggested text
- **Confirm/Replace Logic:** User can accept AI suggestion or cancel
- **Text Replacement:** Actually update editor content when user confirms
- **Edit History:** Track all edits made via AI actions
- **Streaming Responses:** Stream long AI responses for better UX (optional enhancement)

## **API Documentation References**

- **Gemini API Overview:** https://ai.google.dev/gemini-api/docs
- **Text Generation Guide:** https://ai.google.dev/gemini-api/docs/text-generation
- **JavaScript Quickstart:** https://ai.google.dev/gemini-api/docs/quickstart#javascript_1
- **Models & Availability:** https://ai.google.dev/gemini-api/docs/models
- **Rate Limits & Pricing:** https://ai.google.dev/gemini-api/docs/pricing