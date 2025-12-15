/**
 * Gemini API utility using Google GenAI SDK
 * Calls Google Gemini API for chat and text editing actions
 */

import { GoogleGenAI } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn("VITE_GEMINI_API_KEY not set. Please add it to .env.local");
}

const client = new GoogleGenAI({
  apiKey: API_KEY,
});

/**
 * Call Gemini API with a prompt
 * @param {string} prompt - The user prompt
 * @returns {Promise<string>} - AI response text
 */
export async function callGemini(prompt) {
  if (!API_KEY) {
    throw new Error("Gemini API key not configured. Please add VITE_GEMINI_API_KEY to .env.local");
  }

  try {
    const response = await client.models.generateContent({
      model: "gemma-3-27b-it",
      contents: prompt,
    });

    const text = response.text;

    if (!text) {
      throw new Error("No response from Gemini API");
    }

    return text;
  } catch (error) {
    console.error("Gemini API error:", error);
    throw error;
  }
}

/**
 * Generate chat response
 * @param {Array} messages - Chat messages array
 * @returns {Promise<string>} - AI response
 */
export async function generateChatResponse(messages) {
  const conversationText = messages
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");

  const prompt = `You are a helpful AI assistant embedded in a text editor. Help the user with writing, editing, and answering questions about their text.

Conversation:
${conversationText}

Respond naturally and concisely. Keep responses under 200 words and avoid any form of formatting.`;

  return callGemini(prompt);
}

/**
 * Generate toolbar action suggestion
 * @param {string} actionId - Action ID (shorten, lengthen, fix-grammar, summarize)
 * @param {string} selectedText - The selected text to modify
 * @returns {Promise<string>} - AI-generated suggestion
 */
export async function generateActionSuggestion(actionId, selectedText) {
  let instruction = "";

  switch (actionId) {
    case "shorten":
      instruction = "Make this text as concise as possible while keeping the core meaning.";
      break;
    case "lengthen":
      instruction = "Expand this text with more detail and explanation.";
      break;
    case "fix-grammar":
      instruction = "Fix grammar, spelling, and punctuation errors. Keep the meaning the same.";
      break;
    case "summarize":
      instruction = "Summarize this text in 2-3 sentences, capturing the key points.";
      break;
    default:
      instruction = "Improve this text.";
  }

  const prompt = `${instruction}

Original text:
"""
${selectedText}
"""

Provide only the modified text, without explanations or quotes.`;

  return callGemini(prompt);
}

/**
 * Stream toolbar action suggestion with callback for each chunk
 * @param {string} actionId - Action ID
 * @param {string} selectedText - The selected text to modify
 * @param {Function} onChunk - Callback function called with each text chunk
 * @returns {Promise<string>} - Complete AI-generated suggestion
 */
export async function streamActionSuggestion(actionId, selectedText, onChunk) {
  if (!API_KEY) {
    throw new Error("Gemini API key not configured. Please add VITE_GEMINI_API_KEY to .env.local");
  }

  let instruction = "";

  switch (actionId) {
    case "shorten":
      instruction = "Make this text as concise as possible while keeping the core meaning.";
      break;
    case "lengthen":
      instruction = "Expand this text with more detail and explanation.";
      break;
    case "fix-grammar":
      instruction = "Fix grammar, spelling, and punctuation errors. Keep the meaning the same.";
      break;
    case "summarize":
      instruction = "Summarize this text in 2-3 sentences, capturing the key points.";
      break;
    default:
      instruction = "Improve this text.";
  }

  const prompt = `${instruction}

Original text:
"""
${selectedText}
"""

Strictly provide only the modified text, without any additional explanations or quotes from your end.`;

  try {
    const stream = await client.models.generateContentStream({
      model: "gemma-3-27b-it",
      contents: prompt,
    });

    let fullText = "";
    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }

    return fullText;
  } catch (error) {
    console.error("Gemini streaming error:", error);
    throw error;
  }
}
