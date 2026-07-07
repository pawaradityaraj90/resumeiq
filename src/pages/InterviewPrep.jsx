import { useState } from "react";
import { MessageSquare, ChevronDown, ChevronUp, Brain, User, Briefcase, Code } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { interviewQuestions } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function InterviewPrep() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("hr");

  const runGenerate = async () => {
    if (!resumeText.trim()) {
      toast.error("Please add resume content");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await interviewQuestions(resumeText, jobDesc);
      if (!data) throw new Error("Invalid response");
      setResult(data);
      storage.add(user, "interviews", data);
      toast.success("Questions generated!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "hr", label: "HR", icon: User, color: "blue" },
    { id: "technical", label: "Technical", icon: Code, color: "purple" },
    { id: "resumeBased", label: "Resume-Based", icon: Briefcase, color: "green" },
    { id: "jobBased", label: "Job-Based", icon: Brain, color: "orange" },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="AI Interview Preparation"
        subtitle="Practice with personalized interview questions"
        icon={MessageSquare}
      />

      <Card className="mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Your Resume</h3>
            <ResumeSelector onChange={(r, text) => setResumeText(text)} />
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={5}
              placeholder="Or paste resume..."
              className="w-full mt-2 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <h3 className="font-semibold mb-2">Job Description (optional)</h3>
            <textarea
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              rows={8}
              placeholder="Paste job description for job-specific questions..."
              className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button onClick={runGenerate} disabled={loading}>
            <Brain className="w-4 h-4 inline mr-2" /> Generate Questions
          </Button>
        </div>
      </Card>

      {loading && <Loader text="Generating interview questions..." />}

      {result && (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {tabs.map((tab) => {
              const count = result[tab.id]?.length || 0;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                      : "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      isActive ? "bg-white/20" : "bg-gray-100 dark:bg-slate-800"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {result[activeTab]?.map((q, i) => (
              <QuestionCard key={i} question={q} index={i + 1} />
            ))}
            {(!result[activeTab] || result[activeTab].length === 0) && (
              <Card>
                <p className="text-center text-gray-500 py-8">
                  No questions generated for this category
                </p>
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function QuestionCard({ question, index }) {
  const [open, setOpen] = useState(false);

  const difficultyColors = {
    Easy: "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-300",
    Medium: "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300",
    Hard: "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-300",
  };

  return (
    <Card>
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left flex items-start justify-between gap-3"
      >
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {index}
            </span>
            {question.difficulty && (
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                  difficultyColors[question.difficulty] || difficultyColors.Medium
                }`}
              >
                {question.difficulty}
              </span>
            )}
          </div>
          <p className="font-medium">{question.question}</p>
        </div>
        {open ? <ChevronUp className="w-5 h-5 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 flex-shrink-0" />}
      </button>

      {open && question.answer && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
          <p className="text-xs font-semibold text-gray-500 mb-2">SUGGESTED ANSWER</p>
          <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-800 p-4 rounded-lg whitespace-pre-wrap">
            {question.answer}
          </p>
        </div>
      )}
    </Card>
  );
}