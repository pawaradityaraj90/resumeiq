import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-950 dark:to-slate-900 p-4">
      <h1 className="text-8xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        404
      </h1>
      <p className="text-xl text-gray-600 dark:text-gray-300 mt-4 mb-8">Page not found</p>
      <Link
        to="/"
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-90"
      >
        <Home className="w-5 h-5" /> Go Home
      </Link>
    </div>
  );
}