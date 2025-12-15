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
