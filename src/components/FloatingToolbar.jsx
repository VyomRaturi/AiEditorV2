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
