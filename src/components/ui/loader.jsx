import { Loader2 } from "lucide-react";

export default function Loader({ text = "AI is thinking..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">{text}</p>
    </div>
  );
}