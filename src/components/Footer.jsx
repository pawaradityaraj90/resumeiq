import { Heart, Mail, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 mt-12">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid md:grid-cols-3 gap-8 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-bold text-blue-600">ResumeIQ</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your AI-powered career assistant.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Features</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>AI Resume Builder</li>
              <li>ATS Checker</li>
              <li>Cover Letter Generator</li>
              <li>Interview Preparation</li>
              <li>Career Recommendations</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Connect</h4>
            <div className="flex gap-3">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
                GH
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
                IN
              </a>
              <a href="mailto:pawaradityaraj90@gmail.com" className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
                <Mail className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
              Made with <Heart className="w-3 h-3 inline text-red-500" /> using React and Gemini AI
            </p>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-slate-700 pt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
            © 2026 ResumeIQ. All Rights Reserved by <span className="text-blue-600 font-bold">Aditya Shivaji Pawar</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Unauthorized copying, distribution, or use of this software is strictly prohibited.
          </p>
        </div>
      </div>
    </footer>
  );
}