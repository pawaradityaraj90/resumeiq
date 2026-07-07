import { useState, useRef } from "react";
import { Mail, Download, Copy, Wand2, Save } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { generateCoverLetter } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import { exportToPDF } from "../utils/pdfExport";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function CoverLetter() {
  const { user } = useAuth();
  const previewRef = useRef(null);

  const [resumeText, setResumeText] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!resumeText.trim() || !company || !role) {
      toast.error("Fill resume, company, and role");
      return;
    }
    setLoading(true);
    setLetter("");

    try {
      const text = await generateCoverLetter(resumeText, company, role, jobDesc);
      setLetter(text);
      toast.success("Cover letter generated!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveLetter = () => {
    if (!letter) return;
    storage.add(user, "coverLetters", {
      company,
      role,
      content: letter,
    });
    toast.success("Cover letter saved!");
  };

  const downloadPDF = () => {
    if (!previewRef.current) return;
    exportToPDF(previewRef.current, `CoverLetter-${company}.pdf`);
  };

  const copy = () => {
    navigator.clipboard.writeText(letter);
    toast.success("Copied!");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="AI Cover Letter Generator" subtitle="Generate company & job-specific cover letters" icon={Mail} />

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-semibold mb-4">Letter Details</h3>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Your Resume</label>
              <ResumeSelector onChange={(r, text) => setResumeText(text)} />
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                rows={4}
                placeholder="Or paste resume content..."
                className="w-full mt-2 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Company Name *</label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Google"
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Job Role *</label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Engineer"
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Job Description (optional)</label>
              <textarea
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                rows={5}
                placeholder="Paste job description for better personalization..."
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <Button onClick={generate} disabled={loading} className="w-full">
              <Wand2 className="w-4 h-4 inline mr-2" />
              {loading ? "Generating..." : "Generate Cover Letter"}
            </Button>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Preview</h3>
            {letter && (
              <div className="flex gap-2">
                <Button variant="secondary" onClick={copy}>
                  <Copy className="w-4 h-4" />
                </Button>
                <Button variant="secondary" onClick={saveLetter}>
                  <Save className="w-4 h-4" />
                </Button>
                <Button onClick={downloadPDF}>
                  <Download className="w-4 h-4 inline mr-1" /> PDF
                </Button>
              </div>
            )}
          </div>

          {loading && <Loader text="Writing your cover letter..." />}

          {!loading && !letter && (
            <div className="text-center py-12 text-gray-400">
              <Mail className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Your cover letter will appear here</p>
            </div>
          )}

          {letter && (
            <>
              <textarea
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
                rows={20}
                className="w-full p-4 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm font-serif"
              />
              <div
                ref={previewRef}
                className="hidden p-8 bg-white text-slate-900 font-serif"
              >
                <pre className="whitespace-pre-wrap font-serif">{letter}</pre>
              </div>
            </>
          )}
        </Card>
      </div>

      <SavedLetters user={user} />
    </div>
  );
}

function SavedLetters({ user }) {
  const letters = storage.get(user, "coverLetters");
  if (letters.length === 0) return null;

  return (
    <Card className="mt-6">
      <h3 className="font-bold mb-3">Saved Cover Letters ({letters.length})</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {letters.map((l) => (
          <div
            key={l.id}
            className="p-4 border border-gray-200 dark:border-slate-700 rounded-lg hover:shadow-md transition"
          >
            <p className="font-semibold">{l.role}</p>
            <p className="text-sm text-gray-500">{l.company}</p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(l.createdAt).toLocaleDateString()}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-3">
              {l.content.substring(0, 100)}...
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}