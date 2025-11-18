import React, { useRef, useEffect, useCallback } from "react";
import styled from "styled-components";

// Styled component for the editor
const Editor = styled.div`
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  padding: 0.5rem;
  min-height: 100px;
  outline: none;
  padding-left: 2rem;

  ul {
    list-style-type: disc;
    margin: 0;
    padding: 0;
  }
`;

interface BulletListEditorProps {
  items?: string[];
  onInputChange: (items: string[]) => void;
}

const BulletListEditor: React.FC<BulletListEditorProps> = ({
  items,
  onInputChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  const ensureDefaultListStructure = useCallback(() => {
    const editor = editorRef.current;
    if (editor && !editor.innerHTML.trim()) {
      // Insert the default <ul><li><br></li></ul> structure if empty
      editor.innerHTML = "<ul><li><br></li></ul>";
    }
  }, []);

  const extractListItems = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      const listItems = editor.querySelectorAll("ul > li");
      return Array.from(listItems).map(
        (li) => li?.textContent?.trim() || ""
      );
    }
    return [];
  }, []);

  const handleInput = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      ensureDefaultListStructure(); // Ensure valid structure on input
      const listArray = extractListItems();
      onInputChange(listArray); // Notify parent of changes
    }
  }, [ensureDefaultListStructure, extractListItems, onInputChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const editor = editorRef.current;

      if (editor) {
        // Prevent deletion of the last bullet point
        if (
          e.key === "Backspace" &&
          editor.innerHTML === "<ul><li><br></li></ul>"
        ) {
          e.preventDefault();
        }

        // Handle Enter key to create a new bullet point
        if (e.key === "Enter") {
          e.preventDefault();

          const ul = editor.querySelector("ul");
          if (ul) {
            const newLi = document.createElement("li");
            const br = document.createElement("br");
            newLi.appendChild(br);
            ul.appendChild(newLi);

            // Move the caret to the new <li>
            const range = document.createRange();
            const sel = window.getSelection();
            range.setStart(newLi, 0);
            range.collapse(true);
            sel?.removeAllRanges();
            sel?.addRange(range);
          }
        }
      }
    },
    []
  );

  useEffect(() => {
    const editor = editorRef.current;
    if (editor) {
      const currentListItems = extractListItems();
      if (JSON.stringify(currentListItems) !== JSON.stringify(items)) {
        if (items && items.length > 0) {
          const ul = document.createElement("ul");
          items.forEach((item) => {
            const li = document.createElement("li");
            li.textContent = item;
            ul.appendChild(li);
          });
          editor.innerHTML = ""; // Clear and re-render
          editor.appendChild(ul);
        } else if (editor.innerHTML.trim() === "") {
          editor.innerHTML = "<ul><li><br></li></ul>";
        }
      }
    }
  }, [items, extractListItems]);

  return (
    <Editor
      ref={editorRef}
      contentEditable
      onFocus={ensureDefaultListStructure} // Ensure default structure on focus
      onKeyDown={handleKeyDown}
      onInput={handleInput}
    ></Editor>
  );
};

export default BulletListEditor;
