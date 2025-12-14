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
