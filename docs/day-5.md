# **Day 5: Preview Modal + Confirm/Replace (Toolbar AI Edits) & Plain-Text Paste**

## **Goal**

Add a preview modal for toolbar AI actions so users can compare Original vs AI Suggestion and confirm or cancel before replacing text. Also enforce plain-text pasting in the editor to strip formatting.

## **New Features Today**

- Preview modal with Original vs AI Suggestion and Confirm/Replace flow
- In-place replacement of the selected text on confirm
- Toolbar buttons disable during AI requests to prevent spam
- Plain-text paste handling in the editor (no formatting retained)

## **Files Touched**

- `src/components/Editor.jsx`
- `src/components/PreviewModal.jsx`
- (Existing) `src/components/FloatingToolbar.jsx`, `src/components/ToolbarButton.jsx`, `src/lib/gemini.js`

## **Implementation Details**

### 1) Preview Modal Component

File: `src/components/PreviewModal.jsx`

```jsx
export default function PreviewModal({
  actionId,
  originalText,
  suggestion,
  onConfirm,
  onCancel,
}) {
  const actionLabelMap = {
    shorten: "Shorten",
    lengthen: "Lengthen",
    "fix-grammar": "Fix Grammar",
    summarize: "Summarize",
  };

  const title = actionLabelMap[actionId] || "AI Suggestion";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700">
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
            </h4>
            <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 text-sm text-gray-900 dark:text-gray-100">
              {suggestion}
            </pre>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 rounded-b-xl">
          <button
            className="px-4 py-2 rounded-lg border hover:cursor-pointer border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg border hover:cursor-pointer border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            onClick={onConfirm}
          >
            Confirm & Replace
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Notes:**

- Simple, accessible modal with dark-mode styles.
- Scrollable body if content is long.
- Explicit Cancel and Confirm buttons.

### 2) Editor Integration (Preview + Replace + Paste)

File: `src/components/Editor.jsx`

```jsx
import { useRef, useEffect, useState } from "react";
import FloatingToolbar from "./FloatingToolbar";
import PreviewModal from "./PreviewModal";
import useSelection from "../hooks/useSelection";
import { generateActionSuggestion } from "../lib/gemini";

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
      alert("No selection found. Please select text again.");
      return;
    }

    setIsActionLoading(true);
    try {
      const suggestion = await generateActionSuggestion(actionId, t);
      setPreview({
        open: true,
        actionId,
        originalText: t,
        suggestion,
        range: selectionRange.cloneRange(),
      });
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsActionLoading(false);
      hideToolbar();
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

    setPreview({
      open: false,
      actionId: null,
      originalText: "",
      suggestion: "",
      range: null,
    });
  };

  const handleCancelPreview = () => {
    setPreview({
      open: false,
      actionId: null,
      originalText: "",
      suggestion: "",
      range: null,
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
          onConfirm={handleConfirmReplace}
          onCancel={handleCancelPreview}
        />
      )}
    </div>
  );
}
```

**Key behaviors:**

- **Preview flow:** Toolbar action → fetch AI suggestion → open modal → confirm replaces selection → caret moves after inserted text.
- **Selection safety:** Uses `selectionRange.cloneRange()` to keep the original range stable until confirm.
- **Loading guard:** `isActionLoading` prevents multiple simultaneous requests.
- **Paste handling:** `handlePaste` forces plaintext insertion; no formatting retained.

### 3) Toolbar Buttons Remain Disabled While Loading

Already covered in Day 4; works with Day 5 flow:

- `FloatingToolbar` receives `isLoading` and passes `disabled` to `ToolbarButton`
- Buttons show `opacity-50 cursor-not-allowed` and do not fire while busy

## **Summary of Day 5 Work**

- Added preview modal for toolbar AI actions (Original vs AI Suggestion)
- Implemented confirm/replace logic that edits the selected text in-place
- Preserved selection via cloned ranges for reliable replacement
- Disabled toolbar buttons during AI calls to prevent spam
- Enforced plaintext paste in the editor (no formatting)

## **Next Steps**

- Add keyboard shortcuts (Esc to close modal, Enter to confirm)
- Animate modal open/close for smoother UX
- Optional: show diff/highlight between original and suggestion
- Consider streaming suggestions for long responses