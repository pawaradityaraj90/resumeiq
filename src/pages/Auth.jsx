import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  function login() {
  if (!name.trim()) return alert("Enter name");

  localStorage.setItem("user", name);

  // 🔥 trigger React update manually
  window.dispatchEvent(new Event("storage"));

  navigate("/builder");
}

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>ResumeIQ Login</h1>

        <input
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.input}
        />

        <button onClick={login} style={styles.button}>
          Continue
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  },

  card: {
    backgroundColor: "white",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    width: "300px",
    textAlign: "center",
  },

  input: {
    width: "100%",
    padding: "10px",
    marginTop: "10px",
    marginBottom: "10px",
  },

  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#111827",
    color: "white",
    border: "none",
    cursor: "pointer",
  },
};