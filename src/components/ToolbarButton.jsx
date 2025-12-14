export default function ToolbarButton({
  icon,
  label,
  onClick,
  disabled = false,
}) {
  return (
    <button
      className={`flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-xs font-medium text-gray-900 dark:text-gray-100 transition-all ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
      }`}
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()}
      disabled={disabled}
      title={label}
    >
      <span className="text-sm">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
