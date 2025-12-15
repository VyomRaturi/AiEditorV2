# AI Editor V2 — AI‑Powered Text Editor with Chat Assistant

A modern, fast, and minimal AI writing workspace built with React + Vite. It features a content‑editable editor, an AI chat assistant, and an inline editing toolbar with real‑time streaming AI suggestions, dark mode, keyboard shortcuts, and toast notifications.

## Key Features

- AI inline editing toolbar (Shorten, Lengthen, Fix Grammar, Summarize)
- Preview Modal: Compare Original vs AI Suggestion before applying
- Real‑time streaming for toolbar suggestions (progressive text updates)
- Chat Assistant sidebar (concise answers; non‑streaming currently)
- Dark mode with persistent preference
- Plain‑text paste (strips formatting on paste)
- Keyboard shortcuts (Esc to close, Enter to confirm)
- Toast notifications for success and errors
- Smooth UI animations and polished UX

## Tech Stack

- React 19 + Vite 7
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Google GenAI SDK (`@google/genai`) — model: `gemma-3-27b-it`
- React Hot Toast (`react-hot-toast`)

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- A Google AI Studio API key (for Generative AI)

### 1) Clone and Install

```bash
git clone <your-repo-url>
cd AiEditorV2
npm install
```

### 2) Configure Environment

Create a `.env.local` file in the project root with your API key:

```bash
# .env.local
VITE_GEMINI_API_KEY=your_api_key_here
```

Get a key from: https://ai.google.dev

### 3) Run the App

```bash
npm run dev
```

Open the local URL shown in your terminal.

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Production build
- `npm run preview` — Preview the production build
- `npm run lint` — Lint the project

## Usage Guide

- Editor: Type in the main editor area. Paste is plain‑text only (formatting removed).
- Select text: A floating toolbar appears with AI actions.
- Choose an action: A modal opens immediately and streams the AI suggestion in real time.
- Review & Apply: Compare Original vs Suggestion, then Confirm & Replace or Cancel.
- Chat: Ask questions in the right sidebar and receive concise AI responses.

### Keyboard Shortcuts

- `Esc` — Close the toolbar or close the preview modal
- `Enter` — Confirm & Replace in the modal (enabled after streaming completes)

## Configuration Notes

- Dark Mode: Toggled by adding/removing the `dark` class on the `<html>` element (handled by the UI). Styles are written with Tailwind’s dark variant.
- Toast Styling: Done inline in `src/App.jsx` and adapts automatically to light/dark mode.
- Models: The default model used is `gemma-3-27b-it`. You can change it in `src/lib/gemini.js` (e.g., to a Gemini model available to your key/region).

## Project Structure

```
AiEditorV2/
  ├─ public/
  ├─ src/
  │   ├─ assets/
  │   ├─ components/
  │   │   ├─ Editor.jsx
  │   │   ├─ FloatingToolbar.jsx
  │   │   ├─ PreviewModal.jsx
  │   │   ├─ ChatSidebar.jsx
  │   │   ├─ ChatMessage.jsx
  │   │   ├─ Header.jsx
  │   │   └─ ToolbarButton.jsx
  │   ├─ hooks/
  │   │   ├─ useDarkMode.js
  │   │   └─ useSelection.js
  │   ├─ lib/
  │   │   └─ gemini.js
  |   ├─ App.css
  │   ├─ App.jsx
  │   ├─ index.css
  │   └─ main.jsx
  ├─ .env.local
  ├─ .gitignore
  ├─ README.md
  ├─ index.html
  ├─ package.json
  ├─ vite.config.js
  ├─ tailwind.config.js
  ├─ vercel.json
  └─ eslint.config.js
```

## Implementation Highlights

### Streaming (Toolbar Actions)

- Implemented with `generateContentStream()` from `@google/genai`
- UI updates progressively via an async iterator and a callback
- See `src/lib/gemini.js` (`streamActionSuggestion`) and `src/components/Editor.jsx`

### Preview Modal UX

- Live indicator and loading state while streaming
- Confirm button disabled until streaming completes
- Click outside to close; Esc to close; Enter to confirm

### Plain‑Text Paste

- Intercepts `paste` in the editor and inserts `text/plain` only
- Keeps the document clean from external formatting

### Toast Notifications

- `react-hot-toast` used for non‑blocking feedback
- Conditional colors in `src/App.jsx` for light/dark modes

## Troubleshooting

- Missing API Key: Set `VITE_GEMINI_API_KEY` in `.env.local` and restart dev server.
- 401/Permission Errors: Ensure your key has access to the selected model.
- Network/Timeouts: Check connectivity; try a simpler prompt.
- Empty Responses: Some models may filter outputs; try a different model or adjust prompts.

## Acknowledgements

- Google GenAI SDK — https://ai.google.dev
- Tailwind CSS — https://tailwindcss.com
- Vite — https://vite.dev
- React Hot Toast — https://react-hot-toast.com