export default function Home() {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>ResumeIQ</h1>
      <p style={styles.subtitle}>
        Build your professional resume easily
      </p>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: "52px",
    margin: "0",
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    marginTop: "12px",
    fontSize: "18px",
    color: "#6b7280",
  },
};