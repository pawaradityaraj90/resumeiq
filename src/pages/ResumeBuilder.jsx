import { useEffect, useRef, useState } from "react";
import html2pdf from "html2pdf.js";

export default function ResumeBuilder() {
  const resumeRef = useRef();

  const user = localStorage.getItem("user") || "Guest";

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    skills: "",
    education: "",
    projects: "",
    experience: "",
  };

  const [resumes, setResumes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [template, setTemplate] = useState("classic");

  // LOAD USER DATA
  useEffect(() => {
    const saved = localStorage.getItem(`${user}-resumes`);
    const savedTemplate = localStorage.getItem(`${user}-template`);

    if (saved) {
      const parsed = JSON.parse(saved);
      setResumes(parsed);

      if (parsed.length > 0) {
        setActiveId(parsed[0].id);
        setForm(parsed[0].data);
      }
    }

    if (savedTemplate) setTemplate(savedTemplate);
  }, [user]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  // CREATE NEW RESUME
  function createNewResume() {
    const newResume = {
      id: Date.now(),
      name: "Untitled Resume",
      data: emptyForm,
    };

    const updated = [newResume, ...resumes];
    setResumes(updated);
    setActiveId(newResume.id);
    setForm(emptyForm);

    localStorage.setItem(`${user}-resumes`, JSON.stringify(updated));
  }

  // SAVE RESUME
  function saveResume() {
    const updated = resumes.map((r) =>
      r.id === activeId ? { ...r, data: form } : r
    );

    setResumes(updated);

    localStorage.setItem(`${user}-resumes`, JSON.stringify(updated));
    localStorage.setItem(`${user}-template`, template);

    alert("Resume Saved!");
  }

  // SWITCH RESUME
  function openResume(resume) {
    setActiveId(resume.id);
    setForm(resume.data);
  }

  // DELETE RESUME
  function deleteResume(id) {
    const updated = resumes.filter((r) => r.id !== id);

    setResumes(updated);
    localStorage.setItem(`${user}-resumes`, JSON.stringify(updated));

    if (id === activeId && updated.length > 0) {
      setActiveId(updated[0].id);
      setForm(updated[0].data);
    }
  }

  function downloadPDF() {
    html2pdf().from(resumeRef.current).save("ResumeIQ.pdf");
  }

  return (
    <div style={styles.container}>
      
      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <h3>Your Resumes</h3>

        <button onClick={createNewResume} style={styles.newBtn}>
          + New Resume
        </button>

        {resumes.map((r) => (
          <div key={r.id} style={styles.resumeItem}>
            <span onClick={() => openResume(r)} style={{ cursor: "pointer" }}>
              {r.data.name || "Untitled"}
            </span>

            <button onClick={() => deleteResume(r.id)} style={styles.delBtn}>
              X
            </button>
          </div>
        ))}
      </div>

      {/* BUILDER */}
      <div style={styles.left}>
        <h2>Resume Builder</h2>

        <div style={styles.templateBox}>
          <button onClick={() => setTemplate("classic")} style={styles.tab}>Classic</button>
          <button onClick={() => setTemplate("modern")} style={styles.tab}>Modern</button>
          <button onClick={() => setTemplate("minimal")} style={styles.tab}>Minimal</button>
        </div>

        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} style={styles.input} />
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} style={styles.input} />
        <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} style={styles.input} />

        <textarea name="skills" placeholder="Skills" value={form.skills} onChange={handleChange} style={styles.textarea} />
        <textarea name="education" placeholder="Education" value={form.education} onChange={handleChange} style={styles.textarea} />
        <textarea name="projects" placeholder="Projects" value={form.projects} onChange={handleChange} style={styles.textarea} />
        <textarea name="experience" placeholder="Experience" value={form.experience} onChange={handleChange} style={styles.textarea} />

        <button onClick={saveResume} style={styles.button}>Save Resume</button>
        <button onClick={downloadPDF} style={styles.button}>Download PDF</button>

        {/* ✅ REQUIRED BUTTON */}
        <a
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noreferrer"
          style={styles.digitalBtn}
        >
          Built for Digital Heroes
        </a>
      </div>

      {/* PREVIEW */}
      <div style={styles.right}>
        <h2>Live Preview</h2>

        {/* ✅ REQUIRED NAME + EMAIL DISPLAY */}
        <div style={styles.userInfo}>
          <h3>Your Details</h3>
          <p><b>Name:</b> Aditya Shivaji Pawar</p>
          <p><b>Email:</b> Pawaradityaraj90@email.com</p>
        </div>

        <div ref={resumeRef} style={{ ...styles.card, ...templateStyles[template] }}>
          <h2>{form.name || "Your Name"}</h2>
          <p>{form.email || "email@example.com"}</p>
          <p>{form.phone || "Phone Number"}</p>

          <hr />

          <h3>Skills</h3>
          <p>{form.skills || "Add skills..."}</p>

          <h3>Education</h3>
          <p>{form.education || "Add education..."}</p>

          <h3>Projects</h3>
          <p>{form.projects || "Add projects..."}</p>

          <h3>Experience</h3>
          <p>{form.experience || "Add experience..."}</p>
        </div>
      </div>

    </div>
  );
}

const templateStyles = {
  classic: { fontFamily: "Arial" },
  modern: { fontFamily: "Segoe UI", borderLeft: "4px solid #111827", paddingLeft: "15px" },
  minimal: { fontFamily: "Georgia", boxShadow: "none" },
};

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    paddingTop: "70px",
    backgroundColor: "#f3f4f6",
  },

  sidebar: {
    width: "220px",
    backgroundColor: "#111827",
    color: "white",
    padding: "15px",
  },

  left: {
    flex: 1,
    padding: "20px",
    backgroundColor: "white",
    overflowY: "auto",
  },

  right: {
    flex: 1,
    padding: "20px",
    backgroundColor: "#f9fafb",
    overflowY: "auto",
  },

  newBtn: {
    width: "100%",
    padding: "8px",
    marginBottom: "10px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    cursor: "pointer",
  },

  resumeItem: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
  },

  delBtn: {
    backgroundColor: "red",
    border: "none",
    color: "white",
    cursor: "pointer",
  },

  templateBox: {
    display: "flex",
    gap: "10px",
    marginBottom: "10px",
  },

  tab: {
    flex: 1,
    padding: "8px",
    backgroundColor: "#111827",
    color: "white",
    border: "none",
    cursor: "pointer",
  },

  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
  },

  textarea: {
    width: "100%",
    height: "70px",
    marginBottom: "10px",
    padding: "10px",
  },

  button: {
    width: "100%",
    padding: "10px",
    marginTop: "10px",
    backgroundColor: "#111827",
    color: "white",
    border: "none",
    cursor: "pointer",
  },

  digitalBtn: {
    display: "block",
    textAlign: "center",
    marginTop: "10px",
    padding: "10px",
    backgroundColor: "#2563eb",
    color: "white",
    textDecoration: "none",
    borderRadius: "6px",
    fontWeight: "bold",
  },

  userInfo: {
    marginBottom: "15px",
    padding: "10px",
    backgroundColor: "#eef2f7",
    borderRadius: "8px",
  },

  card: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
  },
};