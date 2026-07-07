import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Save, Download, Trash2, Copy, FilePenLine, Eye } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { storage } from "../utils/storage";
import { exportToPDF } from "../utils/pdfExport";

const emptyForm = {
  title: "Untitled Resume",
  name: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  summary: "",
  skills: "",
  education: "",
  experience: "",
  projects: "",
  certifications: "",
};

const templates = [
  { id: "classic", label: "Classic" },
  { id: "modern", label: "Modern" },
  { id: "minimal", label: "Minimal" },
  { id: "creative", label: "Creative" },
];

const previewStyles = {
  classic: "font-sans",
  modern:
    "font-sans border-l-4 border-blue-600 pl-5",
  minimal:
    "font-serif shadow-none border border-gray-200 dark:border-slate-700",
  creative:
    "font-sans rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800",
};

function normalizeResume(resume) {
  return {
    id: resume.id,
    title: resume.title || resume.data?.name || "Untitled Resume",
    template: resume.template || "classic",
    data: {
      ...emptyForm,
      ...(resume.data || {}),
      title: resume.data?.title || resume.title || "Untitled Resume",
    },
    versions: resume.versions || [],
    createdAt: resume.createdAt || new Date().toISOString(),
    updatedAt: resume.updatedAt || new Date().toISOString(),
  };
}

export default function ResumeBuilder() {
  const { user } = useAuth();
  const resumeRef = useRef(null);

  const [resumes, setResumes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [template, setTemplate] = useState("classic");
  const [form, setForm] = useState(emptyForm);

  const activeResume = useMemo(
    () => resumes.find((r) => r.id === activeId) || null,
    [resumes, activeId]
  );

  useEffect(() => {
    const saved = storage.get(user, "resumes").map(normalizeResume);

    if (saved.length > 0) {
      setResumes(saved);
      setActiveId(saved[0].id);
      setForm(saved[0].data);
      setTemplate(saved[0].template || "classic");
    } else {
      const first = {
        id: Date.now(),
        title: "Untitled Resume",
        template: "classic",
        data: { ...emptyForm },
        versions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setResumes([first]);
      setActiveId(first.id);
      setForm(first.data);
      setTemplate(first.template);
      storage.set(user, "resumes", [first]);
    }
  }, [user]);

  useEffect(() => {
    if (!activeResume) return;
    setForm(activeResume.data);
    setTemplate(activeResume.template || "classic");
  }, [activeResume]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const createNewResume = () => {
    const newResume = {
      id: Date.now(),
      title: `Resume ${resumes.length + 1}`,
      template: "classic",
      data: { ...emptyForm, title: `Resume ${resumes.length + 1}` },
      versions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [newResume, ...resumes];
    setResumes(updated);
    setActiveId(newResume.id);
    setForm(newResume.data);
    setTemplate("classic");
    storage.set(user, "resumes", updated);
  };

  const openResume = (resume) => {
    setActiveId(resume.id);
    setTemplate(resume.template || "classic");
    setForm(resume.data);
  };

  const saveResume = () => {
    const current = activeResume || resumes[0];
    if (!current) return;

    const versionSnapshot = {
      id: Date.now(),
      savedAt: new Date().toISOString(),
      data: current.data,
      template: current.template,
    };

    const updated = resumes.map((r) => {
      if (r.id !== current.id) return r;

      return {
        ...r,
        title: form.title || "Untitled Resume",
        template,
        data: { ...form },
        versions: [versionSnapshot, ...(r.versions || [])].slice(0, 10),
        updatedAt: new Date().toISOString(),
      };
    });

    setResumes(updated);
    storage.set(user, "resumes", updated);
    alert("Resume saved!");
  };

  const deleteResume = (id) => {
    const filtered = resumes.filter((r) => r.id !== id);
    setResumes(filtered);
    storage.set(user, "resumes", filtered);

    if (filtered.length > 0) {
      setActiveId(filtered[0].id);
      setForm(filtered[0].data);
      setTemplate(filtered[0].template || "classic");
    } else {
      createNewResume();
    }
  };

  const duplicateResume = () => {
    const current = activeResume;
    if (!current) return;

    const copy = {
      ...current,
      id: Date.now(),
      title: `${current.title} Copy`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      versions: [],
    };

    const updated = [copy, ...resumes];
    setResumes(updated);
    setActiveId(copy.id);
    setForm(copy.data);
    setTemplate(copy.template);
    storage.set(user, "resumes", updated);
  };

  const useVersion = (version) => {
    if (!activeResume) return;
    setForm(version.data);
    setTemplate(version.template || "classic");
  };

  const downloadPDF = () => {
    if (!resumeRef.current) return;
    const filename = `${form.title || "Resume"}.pdf`;
    exportToPDF(resumeRef.current, filename);
  };

  return (
    <div className="grid xl:grid-cols-[280px_1fr_1fr] gap-6">
      {/* Sidebar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-4 h-fit">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">My Resumes</h2>
          <button
            onClick={createNewResume}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            New
          </button>
        </div>

        <div className="space-y-2">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className={`p-3 rounded-xl border cursor-pointer transition ${
                resume.id === activeId
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                  : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <div onClick={() => openResume(resume)} className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">
                    {resume.title || "Untitled Resume"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicateResume();
                    }}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteResume(resume.id);
                    }}
                    className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-950 text-red-600"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Version History */}
        <div className="mt-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <FilePenLine className="w-4 h-4" />
            Version History
          </h3>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {(activeResume?.versions || []).length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No saved versions yet.
              </p>
            ) : (
              activeResume.versions.map((v) => (
                <button
                  key={v.id}
                  onClick={() => useVersion(v)}
                  className="w-full text-left p-3 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                >
                  <p className="text-sm font-medium">
                    {new Date(v.savedAt).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Click to restore this version
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-2xl font-bold">Resume Builder</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Create and edit your resumes with live preview
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={saveResume}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium"
            >
              <Save className="w-4 h-4" />
              Save
            </button>

            <button
              onClick={downloadPDF}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              PDF
            </button>
          </div>
        </div>

        {/* Template picker */}
        <div className="mb-6">
          <p className="text-sm font-medium mb-2">Template</p>
          <div className="flex flex-wrap gap-2">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                  template === t.id
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-transparent border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Resume Title" name="title" value={form.title} onChange={handleChange} />
          <Input label="Full Name" name="name" value={form.name} onChange={handleChange} />
          <Input label="Headline" name="headline" value={form.headline} onChange={handleChange} />
          <Input label="Email" name="email" value={form.email} onChange={handleChange} />
          <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
          <Input label="Location" name="location" value={form.location} onChange={handleChange} />
          <Input label="Website / Portfolio" name="website" value={form.website} onChange={handleChange} />
        </div>

        <div className="mt-4 space-y-4">
          <Textarea label="Professional Summary" name="summary" value={form.summary} onChange={handleChange} />
          <Textarea label="Skills" name="skills" value={form.skills} onChange={handleChange} />
          <Textarea label="Experience" name="experience" value={form.experience} onChange={handleChange} />
          <Textarea label="Projects" name="projects" value={form.projects} onChange={handleChange} />
          <Textarea label="Education" name="education" value={form.education} onChange={handleChange} />
          <Textarea
            label="Certifications"
            name="certifications"
            value={form.certifications}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Live Preview
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Your resume updates as you type
            </p>
          </div>
        </div>

        <div
          ref={resumeRef}
          className={`bg-white text-slate-900 rounded-2xl p-6 shadow-sm ${previewStyles[template]}`}
        >
          <div className="text-center mb-5">
            <h1 className="text-3xl font-bold">{form.name || "Your Name"}</h1>
            <p className="text-lg text-gray-600 mt-1">{form.headline || "Your Headline"}</p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-3 text-sm text-gray-600">
              <span>{form.email || "email@example.com"}</span>
              <span>{form.phone || "Phone Number"}</span>
              <span>{form.location || "Location"}</span>
              <span>{form.website || "Portfolio"}</span>
            </div>
          </div>

          <Section title="Summary" content={form.summary} />
          <Section title="Skills" content={form.skills} />
          <Section title="Experience" content={form.experience} />
          <Section title="Projects" content={form.projects} />
          <Section title="Education" content={form.education} />
          <Section title="Certifications" content={form.certifications} />
        </div>
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1">{label}</span>
      <input
        {...props}
        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
      />
    </label>
  );
}

function Textarea({ label, ...props }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1">{label}</span>
      <textarea
        {...props}
        rows={4}
        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
      />
    </label>
  );
}

function Section({ title, content }) {
  if (!content?.trim()) return null;

  return (
    <section className="mb-4">
      <h2 className="text-lg font-bold border-b border-gray-200 pb-1 mb-2">{title}</h2>
      <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">{content}</p>
    </section>
  );
}