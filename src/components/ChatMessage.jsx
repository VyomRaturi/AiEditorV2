export default function ChatMessage({ message, isLoading = false }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 ${
        isUser ? "flex-row-reverse" : ""
      } animate-fade-in`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser
            ? "bg-gray-200 dark:bg-gray-900 text-white"
            : "bg-gray-200 dark:bg-gray-900 text-gray-700 dark:text-gray-300"
        }`}
      >
        {isUser ? "👤" : "🤖"}
      </div>
      <div
        className={`max-w-xs px-4 py-2 rounded-lg ${
          isUser
            ? "bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-br-none"
            : "bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-bl-none"
        }`}
      >
        {isLoading ? (
          <div className="flex gap-1 py-1">
            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-typing" />
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-typing"
              style={{ animationDelay: "0.2s" }}
            />
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-typing"
              style={{ animationDelay: "0.4s" }}
            />
          </div>
        ) : (
          <p className="text-sm">{message.content}</p>
        )}
      </div>
    </div>
  );
}
