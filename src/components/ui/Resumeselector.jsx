import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { storage } from "../../utils/storage";

export default function ResumeSelector({ value, onChange }) {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);

  useEffect(() => {
    setResumes(storage.get(user, "resumes"));
  }, [user]);

  const resumeToText = (r) => {
    if (!r) return "";
    const d = r.data || r;
    return `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\n\nSkills:\n${d.skills}\n\nEducation:\n${d.education}\n\nExperience:\n${d.experience}\n\nProjects:\n${d.projects}\n\nCertifications:\n${d.certifications || ""}`;
  };

  return (
    <select
      value={value?.id || ""}
      onChange={(e) => {
        const r = resumes.find((x) => x.id === Number(e.target.value));
        onChange(r, resumeToText(r));
      }}
      className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800"
    >
      <option value="">-- Select a saved resume --</option>
      {resumes.map((r) => (
        <option key={r.id} value={r.id}>
          {r.data?.name || "Untitled"} — {new Date(r.id).toLocaleDateString()}
        </option>
      ))}
    </select>
  );
}