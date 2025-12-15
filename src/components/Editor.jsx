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
