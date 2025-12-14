import ChatMessage from "./ChatMessage";

export default function ChatSidebar() {
  // Static messages for UI display only
  const messages = [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your AI assistant. Select text in the editor for quick actions or chat with me below.",
    },
  ];

  return (
    <div className="flex flex-col m-6 h-full bg-white dark:bg-gray-800 rounded-lg">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
      </div>

      {/* Input Area - Non-functional on Day 1 */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            placeholder="Type a message..."
            className="flex-1 p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
            rows="1"
          />
          <button className="px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium text-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
