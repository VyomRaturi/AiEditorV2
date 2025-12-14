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
