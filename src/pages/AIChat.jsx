import { useState, useRef, useEffect } from "react";
import { Bot, Send, User as UserIcon, Trash2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { chatAboutResume } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function AIChat() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    const saved = storage.get(user, "chats");
    if (saved.length > 0 && saved[0].messages) {
      setMessages(saved[0].messages);
    }
  }, [user]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    if (!resumeText.trim()) {
      toast.error("Please select or paste a resume first");
      return;
    }

    const userMsg = { role: "user", content: input, time: new Date().toISOString() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const reply = await chatAboutResume(resumeText, input);
      const botMsg = { role: "bot", content: reply, time: new Date().toISOString() };
      const finalMessages = [...newMessages, botMsg];
      setMessages(finalMessages);

      const chats = storage.get(user, "chats");
      if (chats.length > 0) {
        storage.update(user, "chats", chats[0].id, { messages: finalMessages });
      } else {
        storage.add(user, "chats", { messages: finalMessages });
      }
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (!confirm("Clear all chat history?")) return;
    setMessages([]);
    storage.set(user, "chats", []);
    toast.success("Chat cleared!");
  };

  const suggestions = [
    "How can I improve my resume?",
    "What skills should I add?",
    "Is my resume ATS-friendly?",
    "What jobs am I qualified for?",
    "How do I write a better summary?",
  ];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-180px)] flex flex-col">
      <PageHeader
        title="AI Resume Assistant"
        subtitle="Ask anything about your resume"
        icon={Bot}
      />

      <Card className="mb-4">
        <h3 className="font-semibold mb-2 text-sm">Active Resume</h3>
        <ResumeSelector onChange={(r, text) => setResumeText(text)} />
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={2}
          placeholder="Or paste resume..."
          className="w-full mt-2 p-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-xs"
        />
      </Card>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            Chat
          </h3>
          {messages.length > 0 && (
            <Button variant="secondary" onClick={clearChat}>
              <Trash2 className="w-4 h-4 inline mr-1" /> Clear
            </Button>
          )}
        </div>

        <div ref={chatRef} className="flex-1 overflow-y-auto space-y-3 mb-3 pr-2">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <Bot className="w-16 h-16 mx-auto text-blue-500 opacity-50 mb-3" />
              <p className="text-gray-500 mb-4">Ask me anything about your resume!</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(s)}
                    className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 rounded-full text-sm hover:bg-blue-100 dark:hover:bg-blue-950/50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => <Message key={i} message={m} />)
          )}

          {loading && (
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-gray-100 dark:bg-slate-800 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage()}
            placeholder="Type your question..."
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800"
          />
          <Button onClick={sendMessage} disabled={loading || !input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Message({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex items-start gap-2 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-gradient-to-br from-green-500 to-emerald-600"
            : "bg-gradient-to-br from-blue-500 to-purple-600"
        }`}
      >
        {isUser ? (
          <UserIcon className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
            : "bg-gray-100 dark:bg-slate-800"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}