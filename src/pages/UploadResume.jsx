import { useState, useRef } from "react";
import { Upload, FileText, Loader2, CheckCircle2, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { extractTextFromFile } from "../utils/pdfParser";
import { parseResumeAI } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function UploadResume() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState("");
  const [parsed, setParsed] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;

    const isPDF = selectedFile.type === "application/pdf";
    const isDOCX = selectedFile.name.endsWith(".docx");

    if (!isPDF && !isDOCX) {
      toast.error("Please upload a PDF or DOCX file");
      return;
    }

    setFile(selectedFile);
    setLoading(true);
    setParsed(null);

    try {
      toast.loading("Extracting text...", { id: "extract" });
      const text = await extractTextFromFile(selectedFile);
      setRawText(text);
      toast.success("Text extracted!", { id: "extract" });

      toast.loading("AI parsing resume...", { id: "parse" });
      const result = await parseResumeAI(text);

      if (result) {
        setParsed(result);
        toast.success("Resume parsed!", { id: "parse" });
      } else {
        toast.error("Could not parse resume", { id: "parse" });
      }
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    handleFile(droppedFile);
  };

  const toStringSafe = (val) => {
    if (!val) return "";
    if (Array.isArray(val)) {
      return val
        .map((v) => (typeof v === "string" ? v : JSON.stringify(v)))
        .join("\n");
    }
    return typeof val === "string" ? val : JSON.stringify(val);
  };

  const saveAsResume = () => {
    if (!parsed) return;

    const newResume = {
      id: Date.now(),
      title: "Uploaded: " + (parsed.name || file.name),
      template: "classic",
      data: {
        title: "Uploaded: " + (parsed.name || file.name),
        name: parsed.name || "",
        headline: "",
        email: parsed.email || "",
        phone: parsed.phone || "",
        location: "",
        website: "",
        summary: "",
        skills: toStringSafe(parsed.skills),
        education: toStringSafe(parsed.education),
        experience: toStringSafe(parsed.experience),
        projects: toStringSafe(parsed.projects),
        certifications: toStringSafe(parsed.certifications),
      },
      versions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const existing = storage.get(user, "resumes");
    storage.set(user, "resumes", [newResume, ...existing]);
    toast.success("Resume saved to your collection!");
  };

  const reset = () => {
    setFile(null);
    setRawText("");
    setParsed(null);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader
        title="Upload Resume"
        subtitle="Upload PDF or DOCX to extract and parse"
        icon={Upload}
      />

      {!file ? (
        <Card>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={
              "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition " +
              (dragActive
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                : "border-gray-300 dark:border-slate-600 hover:border-blue-400")
            }
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx"
              hidden
              onChange={(e) => handleFile(e.target.files[0])}
            />
            <Upload className="w-16 h-16 mx-auto text-blue-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Drop your resume here</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              or click to browse
            </p>
            <p className="text-xs text-gray-500">Supports PDF and DOCX files</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={reset}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </Card>

          {loading && (
            <Card>
              <div className="flex flex-col items-center py-8">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-3" />
                <p className="text-gray-600 dark:text-gray-400">
                  AI is parsing your resume...
                </p>
              </div>
            </Card>
          )}

          {parsed && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  Extracted Information
                </h3>
                <Button onClick={saveAsResume}>Save as Resume</Button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Name" value={parsed.name} />
                <Field label="Email" value={parsed.email} />
                <Field label="Phone" value={parsed.phone} />
              </div>

              <div className="mt-4 space-y-4">
                <ListField label="Skills" items={parsed.skills} />
                <ListField label="Education" items={parsed.education} />
                <ListField label="Experience" items={parsed.experience} />
                <ListField label="Projects" items={parsed.projects} />
                <ListField label="Certifications" items={parsed.certifications} />
              </div>
            </Card>
          )}

          {rawText && (
            <Card>
              <h3 className="font-semibold mb-2">Raw Extracted Text</h3>
              <textarea
                readOnly
                value={rawText}
                rows={8}
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-xs font-mono"
              />
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="font-medium">{value || "Not found"}</p>
    </div>
  );
}

function ListField({ label, items }) {
  if (!items || (Array.isArray(items) && items.length === 0)) return null;
  const arr = Array.isArray(items) ? items : [items];

  return (
    <div>
      <p className="text-sm font-semibold mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {arr.map((item, i) => (
          <span
            key={i}
            className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm"
          >
            {typeof item === "string" ? item : JSON.stringify(item)}
          </span>
        ))}
      </div>
    </div>
  );
}