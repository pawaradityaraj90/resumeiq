export default function Navbar() {
  return (
    <nav style={styles.nav}>
      <h2 style={styles.logo}>ResumeIQ</h2>
    </nav>
  );
}

const styles = {
  nav: {
    position: "fixed",
    top: 0,
    width: "100%",
    padding: "15px 30px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
  },
  logo: {
    margin: 0,
    fontSize: "20px",
  },
};
