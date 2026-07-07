import { useState } from "react";
import { GitCompare, Trophy, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { compareResumes } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function CompareResumes() {
  const { user } = useAuth();
  const [resume1, setResume1] = useState("");
  const [resume2, setResume2] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runCompare = async () => {
    if (!resume1.trim() || !resume2.trim() || !jobDesc.trim()) {
      toast.error("Please add both resumes and job description");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await compareResumes(resume1, resume2, jobDesc);
      if (!data) throw new Error("Invalid response");
      setResult(data);
      storage.add(user, "comparisons", data);
      toast.success("Comparison complete!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Compare Resumes"
        subtitle="Compare two resumes for the same job"
        icon={GitCompare}
      />

      <Card className="mb-4">
        <h3 className="font-semibold mb-3">Job Description</h3>
        <textarea
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          rows={5}
          placeholder="Paste the job description..."
          className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
        />
      </Card>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <Card>
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              1
            </span>
            Resume 1
          </h3>
          <ResumeSelector onChange={(r, text) => setResume1(text)} />
          <textarea
            value={resume1}
            onChange={(e) => setResume1(e.target.value)}
            rows={10}
            placeholder="Paste first resume..."
            className="w-full mt-3 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
          />
        </Card>

        <Card>
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-bold">
              2
            </span>
            Resume 2
          </h3>
          <ResumeSelector onChange={(r, text) => setResume2(text)} />
          <textarea
            value={resume2}
            onChange={(e) => setResume2(e.target.value)}
            rows={10}
            placeholder="Paste second resume..."
            className="w-full mt-3 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
          />
        </Card>
      </div>

      <div className="flex justify-center mb-6">
        <Button onClick={runCompare} disabled={loading}>
          <GitCompare className="w-4 h-4 inline mr-2" /> Compare Now
        </Button>
      </div>

      {loading && <Loader text="Comparing resumes..." />}

      {result && (
        <div className="space-y-4">
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Trophy className="w-8 h-8 text-yellow-500" />
              <h3 className="text-2xl font-bold">Resume {result.winner} Wins!</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">Resume 1 Score</p>
                <p className="text-5xl font-bold text-blue-600">{result.resume1Score}</p>
                <p className="text-sm text-gray-500">out of 100</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">Resume 2 Score</p>
                <p className="text-5xl font-bold text-purple-600">{result.resume2Score}</p>
                <p className="text-sm text-gray-500">out of 100</p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-lg mb-3">Detailed Comparison</h3>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {result.comparison}
            </p>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold">Resume 1 Pros</h3>
              </div>
              <ul className="space-y-2">
                {(result.resume1Pros || []).map((p, i) => (
                  <li
                    key={i}
                    className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-sm text-blue-700 dark:text-blue-300"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold">Resume 2 Pros</h3>
              </div>
              <ul className="space-y-2">
                {(result.resume2Pros || []).map((p, i) => (
                  <li
                    key={i}
                    className="p-2 bg-purple-50 dark:bg-purple-950/30 rounded text-sm text-purple-700 dark:text-purple-300"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}