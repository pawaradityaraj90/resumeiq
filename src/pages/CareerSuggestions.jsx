import { useState } from "react";
import { Briefcase, TrendingUp, DollarSign, Building, Star } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { careerRecommendations } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function CareerSuggestions() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    if (!resumeText.trim()) {
      toast.error("Please add resume content");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await careerRecommendations(resumeText);
      if (!data) throw new Error("Invalid response");
      setResult(data);
      storage.add(user, "careers", data);
      toast.success("Career analysis complete!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFitColor = (score) => {
    if (score >= 80) return "from-green-500 to-emerald-500";
    if (score >= 60) return "from-blue-500 to-cyan-500";
    return "from-amber-500 to-orange-500";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Career Recommendations"
        subtitle="Discover the best career paths based on your profile"
        icon={Briefcase}
      />

      <Card className="mb-6">
        <h3 className="font-semibold mb-3">Your Resume</h3>
        <ResumeSelector onChange={(r, text) => setResumeText(text)} />
        <p className="text-center text-sm text-gray-500 my-3">— or paste below —</p>
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={6}
          placeholder="Paste your resume..."
          className="w-full p-4 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
        />
        <div className="mt-4 flex justify-end">
          <Button onClick={runAnalysis} disabled={loading}>
            <Briefcase className="w-4 h-4 inline mr-2" /> Get Recommendations
          </Button>
        </div>
      </Card>

      {loading && <Loader text="Finding the best careers for you..." />}

      {result && (
        <div className="space-y-6">
          {result.bestRoles?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-5 h-5 text-yellow-500" />
                <h3 className="font-bold text-xl">Best Job Roles for You</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {result.bestRoles.map((role, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-xl border border-gray-200 dark:border-slate-700 hover:shadow-lg transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-bold text-lg">{role.role}</h4>
                      <span className="px-3 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full text-sm font-semibold">
                        {role.fitScore}% Fit
                      </span>
                    </div>
                    <div className="mb-3 h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${getFitColor(role.fitScore)}`}
                        style={{ width: `${role.fitScore}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {role.reason}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {result.industries?.length > 0 && (
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <Building className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold">Recommended Industries</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.industries.map((ind, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 rounded-lg font-medium"
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {result.salaryRanges?.length > 0 && (
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <h3 className="font-bold">Salary Ranges</h3>
                </div>
                <ul className="space-y-2">
                  {result.salaryRanges.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-950/30 rounded-lg"
                    >
                      <span className="text-sm font-medium">{s.role}</span>
                      <span className="text-sm font-bold text-green-700 dark:text-green-300">
                        {s.range}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          {result.careerSuggestions?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold">Career Tips & Suggestions</h3>
              </div>
              <ul className="space-y-2">
                {result.careerSuggestions.map((tip, i) => (
                  <li
                    key={i}
                    className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg text-sm border-l-4 border-purple-500"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}