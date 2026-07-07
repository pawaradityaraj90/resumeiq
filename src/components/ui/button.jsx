export default function Button({ children, onClick, variant = "primary", disabled, className = "", type = "button" }) {
  const styles = {
    primary: "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90",
    secondary: "bg-gray-200 dark:bg-slate-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-slate-600",
    danger: "bg-red-600 text-white hover:bg-red-700",
    outline: "border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-800",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2.5 rounded-lg font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}