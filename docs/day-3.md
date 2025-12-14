# **Day 3: Selection Detection + Floating Toolbar**

## **Goal**

Implement text selection detection and a context-sensitive floating toolbar that appears when text is selected in the editor. The toolbar offers quick actions (Shorten, Lengthen, Fix Grammar, Summarize) that will be wired to AI on Day 4. This provides the UI foundation for intelligent text editing.

## **Setup Instructions**

### **Prerequisites**

- Day 1–2 completed and running
- Node.js (v16+) and npm installed
- Editor component with contentEditable support from Day 2

## **Implementation Tasks**

### **Task 1: Selection Detection Hook**

File: `src/hooks/useSelection.js`

```javascript
import { useState, useEffect } from "react";

export const useSelection = (editorRef) => {
  const [selectedText, setSelectedText] = useState("");
  const [selectionRange, setSelectionRange] = useState(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [showToolbar, setShowToolbar] = useState(false);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      const text = selection.toString().trim();

      // Check if selection is inside our editor
      if (
        !editorRef?.current ||
        !selection.anchorNode ||
        !editorRef.current.contains(selection.anchorNode)
      ) {
        setShowToolbar(false);
        setSelectedText("");
        setSelectionRange(null);
        return;
      }

      // Valid selection with text
      if (text.length > 0 && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        // Toolbar dimensions
        const toolbarHeight = 40;
        const toolbarWidth = 280;

        // Center toolbar horizontally over the middle of selection
        let top = rect.top + window.scrollY - toolbarHeight - 8;
        let left =
          rect.left + window.scrollX + rect.width / 2 - toolbarWidth / 2;

        // Boundary checks
        if (top < 10) {
          // Show below if too close to top
          top = rect.bottom + window.scrollY + 8;
        }

        if (left < 5) {
          left = 5;
        } else if (left + toolbarWidth > window.innerWidth - 5) {
          left = window.innerWidth - toolbarWidth - 5;
        }

        setSelectedText(text);
        setSelectionRange(range);
        setPosition({ top, left });
        setShowToolbar(true);
      } else {
        setShowToolbar(false);
        setSelectedText("");
        setSelectionRange(null);
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, [editorRef]);

  const hideToolbar = () => {
    setShowToolbar(false);
    setSelectedText("");
    setSelectionRange(null);
  };

  return {
    selectedText,
    selectionRange,
    position,
    showToolbar,
    hideToolbar,
  };
};

export default useSelection;
```

**Key Features:**

- Listens to `selectionchange` events to track text selection in real-time.
- Validates selection is within the editor using `contains()`.
- Computes toolbar position: centered horizontally above the selection with 8px gap.
- Applies boundary checks to keep toolbar visible on-screen (no clipping).
- Returns state and `hideToolbar()` method for the Editor to control visibility.

### **Task 2: Toolbar Button Component**

File: `src/components/ToolbarButton.jsx`

```jsx
export default function ToolbarButton({ icon, label, onClick }) {
  return (
    <button
      className="flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-xs font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()}
      title={label}
    >
      <span className="text-sm">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
```

**Key Features:**

- Compact button with emoji icon and optional label (hidden on mobile via `hidden sm:inline`).
- `onMouseDown` prevent default prevents losing text selection when clicking.
- Dark mode support with `dark:bg-gray-800`, `dark:text-gray-100`, etc.
- Hover state transitions for visual feedback.

### **Task 3: Floating Toolbar Component**

File: `src/components/FloatingToolbar.jsx`

```jsx
import ToolbarButton from "./ToolbarButton";

export default function FloatingToolbar({
  position,
  selectedText,
  onAction,
  onClose,
}) {
  const actions = [
    { id: "shorten", label: "Shorten", icon: "✂️" },
    { id: "lengthen", label: "Lengthen", icon: "📏" },
    { id: "fix-grammar", label: "Fix Grammar", icon: "✍️" },
    { id: "summarize", label: "Summarize", icon: "🧠" },
  ];

  const handleAction = (actionId) => {
    onAction(actionId, selectedText);
  };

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

**Key Features:**

- Renders four action buttons: Shorten, Lengthen, Fix Grammar, Summarize.
- Positioned absolutely using inline `top` and `left` from the hook.
- `animate-fade-in` class provides smooth entrance animation (defined in Day 2 `index.css`).
- Close button (✕) on the right to dismiss the toolbar.
- Dark mode support throughout.

### **Task 4: Integrate Selection & Toolbar in Editor**

File: `src/components/Editor.jsx`

```jsx
import { useRef, useEffect } from "react";
import FloatingToolbar from "./FloatingToolbar";
import useSelection from "../hooks/useSelection";

export default function Editor({ content, onChange }) {
  const editorRef = useRef(null);
  const { selectedText, position, showToolbar, hideToolbar } =
    useSelection(editorRef);

  // Keep editor content in sync with prop
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerText !== content) {
      editorRef.current.innerText = content;
    }
  }, [content]);

  const handleInput = (e) => {
    onChange(e.currentTarget.innerText);
  };

  const handleAction = (actionId, text) => {
    const t = text || selectedText || "";
    if (!t) return;
    // Day 3 demo: do not modify content; just notify and close
    alert(
      `Day 4 will send "${actionId}" to AI for:\n\n${t.substring(0, 80)}${
        t.length > 80 ? "…" : ""
      }`
    );
    hideToolbar();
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
        />
      )}
    </div>
  );
}
```

**Key Features:**

- Calls `useSelection(editorRef)` to track selection and toolbar state.
- `handleAction()` is a Day 3 demo: clicking an action shows an alert and closes the toolbar.
- On Day 4, this will be replaced with actual AI API calls.
- `FloatingToolbar` is conditionally rendered when `showToolbar === true`.

## **Summary of Day 3 Work**

- **Selection Detection Hook (`useSelection`):** Monitors document selection, validates it's within the editor, computes safe toolbar position with boundary checks, and provides state management.
- **Toolbar Button Component:** Compact, reusable button with icon and label, with dark mode support and `onMouseDown` prevention to preserve selection.
- **Floating Toolbar Component:** Positioned absolutely near the selection, renders four action buttons (Shorten, Lengthen, Fix Grammar, Summarize), and a close button. Includes fade-in animation.
- **Editor Integration:** Wired the hook into the editor, conditionally renders the toolbar, and implements a demo `handleAction()` that shows an alert. Ready for AI integration on Day 4.

## **Next Steps (Day 4)**

- **API Integration:** Replace the alert in `handleAction()` with actual AI API calls (e.g., OpenAI, Anthropic).
- **Response Handling:** Implement streaming or chunked response display.
- **Text Replacement:** After receiving AI response, replace the selected text with the AI-generated result.
- **Loading State:** Show a spinner or "Thinking..." indicator while the AI processes the request.
- **Error Handling:** Gracefully handle API failures (network errors, rate limits, etc.).
