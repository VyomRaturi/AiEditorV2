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
      if (!editorRef?.current || !selection.anchorNode || !editorRef.current.contains(selection.anchorNode)) {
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
        let left = rect.left + window.scrollX + rect.width / 2 - toolbarWidth / 2;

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
