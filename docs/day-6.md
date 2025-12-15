# **Day 6: Real-Time AI Streaming + Toast Notifications + Keyboard Shortcuts**

## **Goal**

Enhance user experience with real-time AI streaming for toolbar actions, replace alert popups with elegant toast notifications, add keyboard shortcuts for power users, and implement click-outside-to-close for the preview modal.

## **New Features Today**

- Real-time AI streaming for toolbar actions (text appears word-by-word)
- Toast notifications instead of alert() popups
- Keyboard shortcuts (Esc to close, Enter to confirm)
- Click outside modal to dismiss
- Conditional toast styling based on dark mode

## **Dependencies Added**

```bash
npm install react-hot-toast
```

**Updated `package.json`:**

```json
{
  "dependencies": {
    "@google/genai": "^1.33.0",
    "@tailwindcss/vite": "^4.1.18",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-hot-toast": "^2.6.0",
    "tailwindcss": "^4.1.18"
  }
}
```

## **Files Modified**

1. `src/lib/gemini.js` - Added `streamActionSuggestion()` function
2. `src/components/Editor.jsx` - Implemented streaming flow, toast notifications
3. `src/components/PreviewModal.jsx` - Added streaming UI, keyboard shortcuts, click-outside
4. `src/components/FloatingToolbar.jsx` - Added Esc keyboard shortcut
5. `src/App.jsx` - Added Toaster component with conditional styling


## **Implementation Details**

### **1) Streaming API Function**

File: `src/lib/gemini.js`

Added new streaming function that uses `generateContentStream()` instead of `generateContent()`:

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
      model: "gemma-3-27b-it",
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

Respond naturally and concisely. Keep responses under 200 words and avoid any form of formatting.`;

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

/**
 * Stream toolbar action suggestion with callback for each chunk
 * @param {string} actionId - Action ID
 * @param {string} selectedText - The selected text to modify
 * @param {Function} onChunk - Callback function called with each text chunk
 * @returns {Promise<string>} - Complete AI-generated suggestion
 */
export async function streamActionSuggestion(actionId, selectedText, onChunk) {
  if (!API_KEY) {
    throw new Error(
      "Gemini API key not configured. Please add VITE_GEMINI_API_KEY to .env.local"
    );
  }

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

Strictly provide only the modified text, without any additional explanations or quotes from your end.`;

  try {
    const stream = await client.models.generateContentStream({
      model: "gemma-3-27b-it",
      contents: prompt,
    });

    let fullText = "";
    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }

    return fullText;
  } catch (error) {
    console.error("Gemini streaming error:", error);
    throw error;
  }
}
```

**Key Changes:**

- Added `streamActionSuggestion()` function that uses `generateContentStream()`
- Uses `for await...of` loop to iterate over streaming chunks
- Calls `onChunk()` callback with accumulated text for each chunk
- Allows UI to update progressively as text arrives

### **2) Editor Component with Streaming**

File: `src/components/Editor.jsx`

```jsx
import { useRef, useEffect, useState } from "react";
import toast from "react-hot-toast";
import FloatingToolbar from "./FloatingToolbar";
import PreviewModal from "./PreviewModal";
import useSelection from "../hooks/useSelection";
import { streamActionSuggestion } from "../lib/gemini";

export default function Editor({ content, onChange }) {
  const editorRef = useRef(null);
  const { selectedText, selectionRange, position, showToolbar, hideToolbar } =
    useSelection(editorRef);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [preview, setPreview] = useState({
    open: false,
    actionId: null,
    originalText: "",
    suggestion: "",
    range: null,
    isStreaming: false,
  });

  // Keep editor content in sync with prop
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerText !== content) {
      editorRef.current.innerText = content;
    }
  }, [content]);

  const handleInput = (e) => {
    onChange(e.currentTarget.innerText);
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();
    const textNode = document.createTextNode(text);
    range.insertNode(textNode);

    // Move caret after inserted text
    range.setStartAfter(textNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);

    // Sync editor content up to parent
    onChange(editorRef.current.innerText);
  };

  const handleAction = async (actionId, text) => {
    const t = text || selectedText || "";
    if (!t || isActionLoading) return;
    if (!selectionRange) {
      toast.error("No selection found. Please select text again.");
      return;
    }

    setIsActionLoading(true);
    hideToolbar();

    // Open modal immediately with loading state
    setPreview({
      open: true,
      actionId,
      originalText: t,
      suggestion: "",
      range: selectionRange.cloneRange(),
      isStreaming: true,
    });

    try {
      // Stream suggestion into modal
      await streamActionSuggestion(actionId, t, (streamedText) => {
        setPreview((prev) => ({
          ...prev,
          suggestion: streamedText,
        }));
      });

      // Mark streaming complete
      setPreview((prev) => ({ ...prev, isStreaming: false }));
    } catch (error) {
      console.error("Action error:", error);
      toast.error(`Failed to generate suggestion: ${error.message}`);
      setPreview({
        open: false,
        actionId: null,
        originalText: "",
        suggestion: "",
        range: null,
        isStreaming: false,
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmReplace = () => {
    if (!preview.range || !editorRef.current) {
      setPreview((p) => ({ ...p, open: false }));
      return;
    }

    // Replace the selected content with the AI suggestion
    const range = preview.range;
    range.deleteContents();
    const textNode = document.createTextNode(preview.suggestion);
    range.insertNode(textNode);

    // Move caret after inserted text
    const selection = window.getSelection();
    selection.removeAllRanges();
    const afterRange = document.createRange();
    afterRange.setStartAfter(textNode);
    afterRange.collapse(true);
    selection.addRange(afterRange);

    // Sync editor content up to parent
    onChange(editorRef.current.innerText);

    toast.success("Text replaced successfully!");

    setPreview({
      open: false,
      actionId: null,
      originalText: "",
      suggestion: "",
      range: null,
      isStreaming: false,
    });
  };

  const handleCancelPreview = () => {
    setPreview({
      open: false,
      actionId: null,
      originalText: "",
      suggestion: "",
      range: null,
      isStreaming: false,
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onPaste={handlePaste}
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
      {preview.open && (
        <PreviewModal
          actionId={preview.actionId}
          originalText={preview.originalText}
          suggestion={preview.suggestion}
          isStreaming={preview.isStreaming}
          onConfirm={handleConfirmReplace}
          onCancel={handleCancelPreview}
        />
      )}
    </div>
  );
}
```

**Key Changes:**

- Import `toast` from `react-hot-toast` instead of using `alert()`
- Import `streamActionSuggestion` instead of `generateActionSuggestion`
- Added `isStreaming` to preview state
- `handleAction()` now:
  1. Opens modal immediately with empty suggestion and `isStreaming: true`
  2. Calls `streamActionSuggestion()` with callback to update suggestion progressively
  3. Sets `isStreaming: false` when complete
- Replaced all `alert()` calls with `toast.error()` and `toast.success()`
- Pass `isStreaming` prop to PreviewModal


### **3) Preview Modal with Streaming + Keyboard + Click-Outside**

File: `src/components/PreviewModal.jsx`

```jsx
import { useEffect, useRef } from "react";

export default function PreviewModal({
  actionId,
  originalText,
  suggestion,
  isStreaming,
  onConfirm,
  onCancel,
}) {
  const modalRef = useRef(null);

  const actionLabelMap = {
    shorten: "Shorten",
    lengthen: "Lengthen",
    "fix-grammar": "Fix Grammar",
    summarize: "Summarize",
  };

  const title = actionLabelMap[actionId] || "AI Suggestion";

  // Keyboard shortcuts: Esc to cancel, Enter to confirm
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCancel();
      } else if (e.key === "Enter" && !isStreaming && suggestion) {
        onConfirm();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, onConfirm, isStreaming, suggestion]);

  // Click outside to close
  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onCancel();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {title} – Preview
          </h3>
          <button
            className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            onClick={onCancel}
            aria-label="Close preview"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-4 space-y-4 max-h-[65vh] overflow-y-auto">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Original
            </h4>
            <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 text-sm text-gray-900 dark:text-gray-100">
              {originalText}
            </pre>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              AI Suggestion
              {isStreaming && <span className="text-blue-500">●</span>}
            </h4>
            <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 text-sm text-gray-900 dark:text-gray-100 min-h-15">
              {isStreaming && !suggestion ? (
                <span className="text-gray-400 dark:text-gray-500 animate-pulse">
                  Generating suggestion...
                </span>
              ) : (
                suggestion
              )}
            </pre>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 rounded-b-xl">
          <button
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onConfirm}
            disabled={isStreaming || !suggestion}
          >
            Confirm & Replace
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Key Features:**

- **Streaming UI:** Shows "Generating suggestion..." placeholder while loading
- **Live Indicator:** Blue dot (●) appears next to "AI Suggestion" header while streaming
- **Progressive Display:** Suggestion text updates in real-time as chunks arrive
- **Keyboard Shortcuts:**
  - `Esc` - Close modal
  - `Enter` - Confirm and replace (only when not streaming and suggestion exists)
- **Click Outside:** Clicking backdrop dismisses modal
- **Disabled State:** Confirm button is disabled while streaming


### **4) Floating Toolbar with Keyboard Shortcut**

File: `src/components/FloatingToolbar.jsx`

```jsx
import { useEffect } from "react";
import ToolbarButton from "./ToolbarButton";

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

  // Keyboard shortcut: Esc to close toolbar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="absolute z-50 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-1 animate-fade-in min-w-65"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center gap-1">
        <div className="flex gap-1 flex-1">
          {actions.map((action) => (
            <ToolbarButton
              key={action.id}
              icon={action.icon}
              label={action.label}
              disabled={isLoading}
              onClick={() => handleAction(action.id)}
            />
          ))}
        </div>
        <button
          className="w-5 h-5 min-w-5 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={onClose}
          title="Close"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
```

**Key Changes:**

- Added `useEffect` to listen for `Escape` key press
- Closes toolbar when Esc is pressed
- Cleanup removes event listener on unmount


### **5) App Component with Toast Integration**

File: `src/App.jsx`

```jsx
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
```

**Key Features:**

- Import `Toaster` from `react-hot-toast`
- Added `<Toaster />` component with configuration:
  - Position: `bottom-left`
  - Duration: 4000ms (4s) default, 3s for success, 5s for errors
  - Conditional styling based on dark mode
- Toast colors match Tailwind's gray palette for consistency

**Toast Styling:**

- **Light Mode:** White background, dark text, light border
- **Dark Mode:** Dark background, light text, darker border
- No CSS variables needed - styles applied conditionally in JS


## **How It Works**

### **Streaming Flow**

1. User selects text and clicks toolbar action (e.g., "Shorten")
2. `handleAction()` immediately opens preview modal with:
   - Empty suggestion
   - `isStreaming: true`
   - Loading placeholder visible
3. `streamActionSuggestion()` is called with callback:
   ```javascript
   await streamActionSuggestion(actionId, text, (streamedText) => {
     setPreview((prev) => ({
       ...prev,
       suggestion: streamedText, // Updates as chunks arrive
     }));
   });
   ```
4. As AI generates text:
   - Each chunk arrives via `for await...of` loop
   - `onChunk()` callback updates modal with accumulated text
   - User sees text appearing word-by-word
5. When complete:
   - Set `isStreaming: false`
   - Enable "Confirm & Replace" button
   - Remove blue dot indicator

### **Keyboard Shortcuts**

**FloatingToolbar:**

- Listens for `keydown` event on window
- If `Escape` pressed → close toolbar

**PreviewModal:**

- Listens for `keydown` event on window
- If `Escape` pressed → cancel and close modal
- If `Enter` pressed AND not streaming AND suggestion exists → confirm replacement
- Cleans up event listeners on unmount

### **Click Outside to Close**

- Backdrop `<div>` has `onClick={handleBackdropClick}`
- Modal content has `ref={modalRef}`
- Click handler checks if click target is outside modal:
  ```javascript
  if (modalRef.current && !modalRef.current.contains(e.target)) {
    onCancel();
  }
  ```
- Clicking inside modal does nothing (event doesn't reach backdrop)

### **Toast Notifications**

**Before (Day 5):**

```javascript
alert("No selection found");
```

**After (Day 6):**

```javascript
toast.error("No selection found. Please select text again.");
toast.success("Text replaced successfully!");
```

**Benefits:**

- Non-blocking (doesn't stop page interaction)
- Auto-dismiss after configured duration
- Themed for light/dark mode
- Stackable (multiple toasts can appear)
- Better UX than alert popups

## **User Experience Improvements**

### **Before Day 6:**

- Click toolbar action → wait 2-5 seconds → see complete suggestion
- Alert popup blocks entire page
- Must use mouse to close modal
- No confirmation feedback on successful replace

### **After Day 6:**

- Click toolbar action → modal appears instantly → watch text generate word-by-word
- Toast notifications are non-blocking and auto-dismiss
- Press Esc to close, Enter to confirm
- Success toast confirms replacement
- Click outside modal to dismiss

## **Key Learnings**

1. **Streaming improves perceived performance** - Users feel the app is faster even if total time is similar
2. **Toasts > Alerts** - Non-blocking notifications provide better UX
3. **Keyboard shortcuts enhance accessibility** - Power users appreciate them
4. **Click-outside is an expected pattern** - Modern modal UX that users anticipate
5. **Progressive loading reduces bounce rate** - Instant feedback keeps users engaged
6. **Event cleanup prevents memory leaks** - Always return cleanup function from useEffect

## **Next Steps (Day 7)**

1. Deployment to Vercel or Netlify
2. Readme documentation update
3. Final testing and polish

## **Resources**

- [React Hot Toast Documentation](https://react-hot-toast.com/)
- [Google Gemini Streaming API](https://ai.google.dev/api/generate-content#stream)
- [MDN: for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- [MDN: KeyboardEvent](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent)
- [MDN: Node.contains()](https://developer.mozilla.org/en-US/docs/Web/API/Node/contains)

**Day 6 Complete!** 🎉

All core functionality is implemented with enhanced UX. The editor now provides real-time AI streaming for toolbar actions, elegant toast notifications, keyboard shortcuts for power users, and modern modal interactions.