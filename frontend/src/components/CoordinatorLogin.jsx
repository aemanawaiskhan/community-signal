
import { useState } from "react";
import { ShieldCheck, Lock, User, Eye, EyeOff } from "lucide-react";
import { coordinatorLogin } from "../services/api";

export default function CoordinatorLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await coordinatorLogin(username.trim(), password);
      onLoginSuccess();
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <ShieldCheck size={34} />
        </div>

        <h1 style={styles.title}>Coordinator Login</h1>
        <p style={styles.subtitle}>
          Sign in to manage and review community reports.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Username</label>

          <div style={styles.inputWrapper}>
            <User size={18} color="#718078" />
            <input
              style={styles.input}
              type="text"
              placeholder="Enter coordinator username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <label style={styles.label}>Password</label>

          <div style={styles.inputWrapper}>
            <Lock size={18} color="#718078" />
            <input
              style={styles.input}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submit,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={styles.footer}>
          Community Signal · Authorized coordinators only
        </p>

        <a href="/" style={styles.backLink}>
          ← Back to public website
        </a>
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background: "#f3f6f2",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    padding: "38px",
    background: "#ffffff",
    borderRadius: "18px",
    boxShadow: "0 12px 40px rgba(30, 60, 45, 0.10)",
  },
  logo: {
    width: "65px",
    height: "65px",
    borderRadius: "18px",
    background: "#e8f1e9",
    color: "#34734c",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 20px",
  },
  title: {
    textAlign: "center",
    color: "#24382c",
    fontSize: "27px",
    margin: "0 0 10px",
  },
  subtitle: {
    textAlign: "center",
    color: "#718078",
    fontSize: "14px",
    lineHeight: 1.6,
    marginBottom: "30px",
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: 600,
    color: "#34483b",
    marginBottom: "9px",
    marginTop: "18px",
  },
  inputWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid #dce5dd",
    borderRadius: "9px",
    padding: "0 13px",
    height: "49px",
  },
  input: {
    flex: 1,
    minWidth: 0,
    border: "none",
    outline: "none",
    fontSize: "14px",
    color: "#26392d",
    background: "transparent",
  },
  eyeButton: {
    border: "none",
    background: "transparent",
    color: "#718078",
    cursor: "pointer",
    display: "flex",
    padding: "5px",
  },
  error: {
    background: "#fff0ef",
    color: "#b83232",
    padding: "11px",
    borderRadius: "8px",
    fontSize: "13px",
    marginTop: "16px",
  },
  submit: {
    width: "100%",
    height: "49px",
    border: "none",
    borderRadius: "9px",
    background: "#34734c",
    color: "white",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    marginTop: "24px",
  },
  footer: {
    textAlign: "center",
    color: "#89958c",
    fontSize: "11px",
    marginTop: "25px",
  },
  backLink: {
    display: "block",
    textAlign: "center",
    color: "#34734c",
    textDecoration: "none",
    fontSize: "13px",
    marginTop: "18px",
  },
};
