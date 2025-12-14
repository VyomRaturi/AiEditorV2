# **Scaler Frontend Assignment (1 Week)**

## **AI-Powered Collaborative Text Editor \+ Chat Assistant**

(Adapted from an actual company assignment)

### **Goal**

Build a lightweight **AI-assisted text editor** where users can:

1. Write freely inside an editor  
2. Chat with an AI assistant  
3. Apply AI-powered edits to selected text using a floating toolbar

This assignment tests practical frontend skills: **React/Next.js**, **text editing interactions**, **AI API integration**, and **deployment**.

# **Core Requirements (Must Have)**

## **1\. Editor**

Create a basic editable area.

You may use **any one**:

* `<textarea>`  
* `<div contentEditable>`

**Optional enhancement:**  
 Learners may try integrating a rich text editor library (e.g., **TipTap**, **Slate**, **Quill**) to improve formatting and selection-handling.

## **2\. Chat Sidebar (Right-Hand Panel)**

Build a simple chat interface where:

* User sends messages  
* You call an AI model (OpenAI / Gemini / Together / etc.)  
* AI replies in chat  
* AI may optionally return edits meant for the editor  
   (e.g., “Fix grammar for this paragraph” or “Rewrite the selected text”)

The chat should feel like a small, embedded assistant.

## **3\. Floating Toolbar (On Text Selection)**

When the user selects text inside the editor:

* Show a **floating toolbar** near the selection  
* Include actions like:  
  * **Shorten**  
  * **Lengthen**  
  * **Fix grammar**  
  * **Convert to table** (simple Markdown/table-like output is fine)

### **Required Workflow**

1. User selects text → toolbar appears  
2. User clicks an action → send selected text \+ desired action to the AI  
3. Show a **Preview Modal** with:  
   * Original text  
   * AI suggestion  
4. On user action:  
   * **Confirm** → Replace selected text  
   * **Cancel** → Keep original

This interaction is the heart of the assignment.

# **Bonus Add-On (Optional)**

These are *not required* but learners may attempt them if they want to create a more impressive demo.

## **A. Rich Text Editor Integration**

Try replacing the simple editor with:

* **TipTap**  
* **Slate.js**  
* **Quill**

This provides a more Notion-like experience and tests advanced editor handling.

## **B. Lightweight Agent Workflow**

Add support for tool-using AI behavior.

Example:

* When user asks:  
   **Find the latest news on Next.js 15 and insert a short summary into the editor.**

Your app may:

1. Perform a simple web search using an API (DuckDuckGo, Serper, Tavily, etc.)  
2. Summarize it via AI  
3. Insert the summary into the editor

Even a very basic implementation counts.

# **Tech Stack (Guidelines)**

* **React or Next.js**  
* **Tailwind CSS** for styling (optional)  
* **Any AI API** (OpenAI, Gemini, TogetherAI, etc.)  
* Deployment on **Vercel** or **Netlify**

# **Submission Checklist**

Students must submit:

1. **Public GitHub Repository**  
2. **Live Deployed Link**  
3. **README with:**  
   * Features implemented  
   * How to run locally  
   * Demo screenshots or short Loom video  
   * Any optional enhancements used (editor library, agent, search, etc.)

# **Recommended 7-Day Work Plan**

**Day 1–2:** Editor \+ chat UI skeleton  
**Day 3:** Selection detection \+ floating toolbar  
**Day 4:** AI integration (chat \+ editor edits)  
**Day 5:** Preview modal \+ confirm/replace logic  
**Day 6:** UI polish \+ error handling  
**Day 7:** Deployment \+ README \+ demo video