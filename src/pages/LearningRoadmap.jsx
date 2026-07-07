import { useState } from "react";
import { Map, Calendar, Clock, ListChecks, Rocket } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { learningRoadmap } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";

export default function LearningRoadmap() {
  const { user } = useAuth();
  const [skills, setSkills] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runRoadmap = async () => {
    if (!skills.trim() || !targetRole.trim()) {
      toast.error("Please provide skills and target role");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await learningRoadmap(skills, targetRole);
      if (!data) throw new Error("Invalid response");
      setResult({ ...data, targetRole });
      storage.add(user, "roadmaps", { ...data, targetRole });
      toast.success("Roadmap created!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Personalized Learning Roadmap"
        subtitle="Get a weekly plan to reach your career goals"
        icon={Map}
      />

      <Card className="mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Skills to Learn *</label>
            <textarea
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              rows={4}
              placeholder="e.g. React, Node.js, AWS, Docker, System Design..."
              className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Target Role *</label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Full Stack Developer"
              className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800"
            />
            <Button onClick={runRoadmap} disabled={loading} className="mt-4 w-full">
              <Rocket className="w-4 h-4 inline mr-2" /> Generate Roadmap
            </Button>
          </div>
        </div>
      </Card>

      {loading && <Loader text="Creating your personalized roadmap..." />}

      {result && (
        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <Clock className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Time</p>
                <p className="text-xl font-bold">{result.estimatedCompletion}</p>
              </div>
              <div className="text-center">
                <Calendar className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Weeks</p>
                <p className="text-xl font-bold">{result.weeks?.length || 0}</p>
              </div>
              <div className="text-center">
                <Rocket className="w-8 h-8 mx-auto text-green-600 mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Target</p>
                <p className="text-xl font-bold">{result.targetRole}</p>
              </div>
            </div>
          </Card>

          {result.learningOrder?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <ListChecks className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-lg">Learning Order</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {result.learningOrder.map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-lg font-medium text-sm">
                      {i + 1}. {step}
                    </span>
                    {i < result.learningOrder.length - 1 && (
                      <span className="text-gray-400">→</span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div>
            <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Week-by-Week Plan
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {result.weeks?.map((w, i) => (
                <Card key={i} className="border-l-4 border-blue-500">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-lg">Week {w.week}</h4>
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-full text-sm font-semibold">
                      {w.hours} hrs
                    </span>
                  </div>

                  <p className="font-semibold text-blue-600 mb-3">{w.topic}</p>

                  {w.technologies?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-500 mb-1">TECHNOLOGIES</p>
                      <div className="flex flex-wrap gap-1">
                        {w.technologies.map((t, j) => (
                          <span
                            key={j}
                            className="px-2 py-1 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 rounded text-xs"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {w.projects?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-1">PRACTICE PROJECTS</p>
                      <ul className="space-y-1">
                        {w.projects.map((p, j) => (
                          <li
                            key={j}
                            className="text-sm p-2 bg-green-50 dark:bg-green-950/30 rounded text-green-700 dark:text-green-300"
                          >
                            ✓ {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}