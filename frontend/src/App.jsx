
import { useEffect, useState } from "react";
import PublicWebsite from "./components/PublicWebsite";
import CoordinatorLogin from "./components/CoordinatorLogin";
import AdminDashboard from "./AdminDashboard";
import {
  getCoordinatorToken,
  coordinatorLogout,
  getReports,
} from "./services/api";

export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const handleNavigation = () => {
      setPath(window.location.pathname);
    };

    window.addEventListener("popstate", handleNavigation);

    return () => {
      window.removeEventListener("popstate", handleNavigation);
    };
  }, []);

  useEffect(() => {
    async function checkSession() {
      if (!path.startsWith("/admin")) {
        setChecking(false);
        return;
      }

      if (!getCoordinatorToken()) {
        setAuthenticated(false);
        setChecking(false);
        return;
      }

      try {
        await getReports();
        setAuthenticated(true);
      } catch {
        coordinatorLogout();
        setAuthenticated(false);
      } finally {
        setChecking(false);
      }
    }

    setChecking(true);
    checkSession();
  }, [path]);

  useEffect(() => {
    const handleExpiredSession = () => {
      setAuthenticated(false);
      setPath("/admin");
      window.history.pushState({}, "", "/admin");
    };

    window.addEventListener(
      "coordinator-session-expired",
      handleExpiredSession
    );

    return () => {
      window.removeEventListener(
        "coordinator-session-expired",
        handleExpiredSession
      );
    };
  }, []);

  function navigate(destination) {
    window.history.pushState({}, "", destination);
    setPath(destination);
  }

  function handleLoginSuccess() {
    setAuthenticated(true);
    navigate("/admin");
  }

  function handleLogout() {
    coordinatorLogout();
    setAuthenticated(false);
    navigate("/admin");
  }

  if (!path.startsWith("/admin")) {
    return <PublicWebsite />;
  }

  if (checking) {
    return (
      <div style={styles.message}>
        Checking coordinator access...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <CoordinatorLogin onLoginSuccess={handleLoginSuccess} />
    );
  }

  return (
    <div>
      <div style={styles.topBar}>
        <span>Community Signal · Coordinator Portal</span>
        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </div>

      <AdminDashboard />
    </div>
  );
}

const styles = {
  message: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    fontFamily: "Arial, sans-serif",
    color: "#34734c",
  },
  topBar: {
    background: "#24382c",
    color: "white",
    padding: "12px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
  },
  logout: {
    background: "#ffffff",
    color: "#24382c",
    border: "none",
    borderRadius: "7px",
    padding: "9px 17px",
    fontWeight: 600,
    cursor: "pointer",
  },
};
