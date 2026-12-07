
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Droplets,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Check,
  X,
  Copy,
  Search,
  Filter,
  Package,
} from "lucide-react";

import {
  getReports,
  analyzeReport,
  getReportAnalysis,
  getSimilarReports,
} from "./services/api";

import IncidentMap from "./components/IncidentMap";
import ResourceSuggestions from "./components/ResourceSuggestions";
import CommunityInsights from "./components/CommunityInsights";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [analyzing, setAnalyzing] = useState(null);
  const [verifying, setVerifying] = useState(null);
  const [analyses, setAnalyses] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [similarReports, setSimilarReports] = useState({});
  const [checkingSimilar, setCheckingSimilar] = useState({});

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [urgencyFilter, setUrgencyFilter] = useState("All");

  async function loadReports() {
    try {
      const data = await getReports();
      setReports(data);

      const savedAnalyses = await Promise.all(
        data.map(async (report) => {
          try {
            const analysis = await getReportAnalysis(report.id);
            return analysis ? [report.id, analysis] : null;
          } catch {
            return null;
          }
        })
      );

      setAnalyses(Object.fromEntries(savedAnalyses.filter(Boolean)));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  async function handleAnalyze(reportId) {
    setAnalyzing(reportId);
    setError("");
    setMessage("");

    try {
      const result = await analyzeReport(reportId);

      setAnalyses((previous) => ({
        ...previous,
        [reportId]: result,
      }));

      setMessage(`AI analysis completed for report #${reportId}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(null);
    }
  }

  async function handleFindSimilar(reportId) {
    setCheckingSimilar((previous) => ({
      ...previous,
      [reportId]: true,
    }));

    setError("");
    setMessage("");

    try {
      const result = await getSimilarReports(reportId);

      setSimilarReports((previous) => ({
        ...previous,
        [reportId]: result.similar_reports,
      }));

      setMessage(
        result.similar_reports.length
          ? `Found ${result.similar_reports.length} potentially similar report(s).`
          : `No similar reports found for report #${reportId}.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingSimilar((previous) => ({
        ...previous,
        [reportId]: false,
      }));
    }
  }

  async function handleVerification(reportId, status) {
    setVerifying({ reportId, status });
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/reports/${reportId}/verification`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Verification failed.");
      }

      setMessage(
        `Report #${reportId} has been ${status.toLowerCase()} successfully.`
      );

      await loadReports();
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(null);
    }
  }

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const query = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !query ||
        report.description?.toLowerCase().includes(query) ||
        report.location?.toLowerCase().includes(query) ||
        String(report.id).includes(query);

      const matchesStatus =
        statusFilter === "All" || report.status === statusFilter;

      const analysis = analyses[report.id];

      const matchesCategory =
        categoryFilter === "All" ||
        analysis?.category === categoryFilter;

      const matchesUrgency =
        urgencyFilter === "All" ||
        analysis?.urgency === urgencyFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesUrgency
      );
    });
  }, [
    reports,
    analyses,
    searchTerm,
    statusFilter,
    categoryFilter,
    urgencyFilter,
  ]);

  function clearFilters() {
    setSearchTerm("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setUrgencyFilter("All");
  }

  const criticalCount = Object.values(analyses).filter(
    (item) => item.urgency === "Critical"
  ).length;

  const pendingCount = reports.filter(
    (report) => report.status === "Pending Verification"
  ).length;

  const verifiedCount = reports.filter(
    (report) => report.status === "Verified"
  ).length;

  const rejectedCount = reports.filter(
    (report) => report.status === "Rejected"
  ).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={25} />
          </div>

          <div>
            <h2>Community Signal</h2>
            <span>Community Intelligence</span>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <div className="nav-item active">
          <Activity size={19} />
          Dashboard
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <ShieldCheck size={20} />
            <p>AI suggestions require human verification.</p>
          </div>

          <span>COMMUNITY SIGNAL © 2026</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Coordinator Portal / Dashboard</span>
            <h1>Community Dashboard</h1>
          </div>

          <div className="top-actions">
            <span className="live-dot"></span>
            System Online

            <button className="refresh-btn" onClick={loadReports}>
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">
              COMMUNITY NEEDS INTELLIGENCE
            </span>

            <h2>Every voice matters. Every need counts.</h2>

            <p>
              Understand community needs, identify urgent situations,
              and support better disaster response.
            </p>
          </div>

          <div className="welcome-icon">
            <Activity size={58} />
          </div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon green">
              <AlertTriangle size={22} />
            </div>

            <div>
              <span>Total Reports</span>
              <strong>{reports.length}</strong>
              <small>Community submissions</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock size={22} />
            </div>

            <div>
              <span>Awaiting Verification</span>
              <strong>{pendingCount}</strong>
              <small>Require coordinator review</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <AlertTriangle size={22} />
            </div>

            <div>
              <span>Critical Suggestions</span>
              <strong>{criticalCount}</strong>
              <small>AI-flagged reports analyzed</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <BrainCircuit size={22} />
            </div>

            <div>
              <span>AI Intelligence</span>
              <strong>Active</strong>
              <small>Gemini-powered analysis</small>
            </div>
          </div>
        </section>

        <section className="stats verification-stats">
          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <span>Verified Reports</span>
              <strong>{verifiedCount}</strong>
              <small>Reviewed by coordinators</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <X size={22} />
            </div>

            <div>
              <span>Rejected Reports</span>
              <strong>{rejectedCount}</strong>
              <small>Rejected after review</small>
            </div>
          </div>
        </section>

        <CommunityInsights
          reports={reports}
          analyses={analyses}
        />

        <section className="content-grid">
          <div className="panel intelligence-panel">
            <div className="panel-heading">
              <div>
                <span className="section-tag">AI-POWERED</span>
                <h3>Community Intelligence</h3>
                <p>Turn reports into actionable information.</p>
              </div>

              <div className="heading-icon brain">
                <BrainCircuit size={25} />
              </div>
            </div>

            <div className="intelligence-item">
              <div className="mini-icon">
                <Droplets size={20} />
              </div>

              <div>
                <strong>Need Categorization</strong>
                <p>Identify water, food, medical and other needs.</p>
              </div>
            </div>

            <div className="intelligence-item">
              <div className="mini-icon">
                <AlertTriangle size={20} />
              </div>

              <div>
                <strong>Urgency Suggestions</strong>
                <p>Highlight reports that may need faster attention.</p>
              </div>
            </div>

            <div className="intelligence-item">
              <div className="mini-icon">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <strong>Human Verification</strong>
                <p>Coordinators review AI suggestions before action.</p>
              </div>
            </div>

            <div className="intelligence-item">
              <div className="mini-icon">
                <Copy size={20} />
              </div>

              <div>
                <strong>Similar Report Detection</strong>
                <p>Identify potentially repeated community reports.</p>
              </div>
            </div>

            <div className="intelligence-item">
              <div className="mini-icon">
                <Package size={20} />
              </div>

              <div>
                <strong>Resource Recommendations</strong>
                <p>Suggest relevant emergency supplies for reported needs.</p>
              </div>
            </div>

            <div className="ai-note">
              AI provides decision support, not confirmed emergency
              assessments or automatic dispatch.
            </div>
          </div>
        </section>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        <IncidentMap
          reports={reports}
          analyses={analyses}
        />

        <section className="panel reports-panel">
          <div className="panel-heading reports-heading">
            <div>
              <span className="section-tag">LIVE COMMUNITY DATA</span>
              <h3>Recent Community Reports</h3>
              <p>
                Search, filter, analyze and verify community reports.
              </p>
            </div>

            <button className="refresh-btn" onClick={loadReports}>
              <RefreshCw size={16} />
              Refresh reports
            </button>
          </div>

          <div
            className="report-filters"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "12px",
              margin: "20px 0",
              padding: "16px",
              borderRadius: "10px",
              background: "#f6f8f6",
              border: "1px solid #e4ebe5",
            }}
          >
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "7px" }}>
                <Search size={14} style={{ display: "inline", marginRight: "5px" }} />
                Search reports
              </label>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Description, location or ID..."
                style={{
                  width: "100%",
                  padding: "11px",
                  border: "1px solid #d9e1da",
                  borderRadius: "7px",
                  background: "#fff",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "7px" }}>
                <Filter size={14} style={{ display: "inline", marginRight: "5px" }} />
                Verification status
              </label>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  width: "100%",
                  padding: "11px",
                  border: "1px solid #d9e1da",
                  borderRadius: "7px",
                  background: "#fff",
                }}
              >
                <option value="All">All statuses</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "7px" }}>
                AI category
              </label>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  width: "100%",
                  padding: "11px",
                  border: "1px solid #d9e1da",
                  borderRadius: "7px",
                  background: "#fff",
                }}
              >
                <option value="All">All categories</option>
                <option value="Water">Water</option>
                <option value="Food">Food</option>
                <option value="Medical">Medical</option>
                <option value="Shelter">Shelter</option>
                <option value="Rescue">Rescue</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "7px" }}>
                AI urgency
              </label>

              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                style={{
                  width: "100%",
                  padding: "11px",
                  border: "1px solid #d9e1da",
                  borderRadius: "7px",
                  background: "#fff",
                }}
              >
                <option value="All">All urgency levels</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "end", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={clearFilters}
                style={{
                  padding: "11px 15px",
                  border: "1px solid #cbd9ce",
                  borderRadius: "7px",
                  background: "#fff",
                  color: "#26734d",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Clear filters
              </button>
            </div>
          </div>

          <div style={{ marginBottom: "15px", fontSize: "13px", color: "#66736a" }}>
            Showing <strong>{filteredReports.length}</strong> of{" "}
            <strong>{reports.length}</strong> reports
          </div>

          {reports.length === 0 ? (
            <div className="empty-state">
              <AlertTriangle size={32} />
              <h4>No reports yet</h4>
              <p>Community submissions will appear here.</p>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="empty-state">
              <Search size={32} />
              <h4>No matching reports</h4>
              <p>Try changing your search or filters.</p>

              <button className="refresh-btn" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="report-list">
              {filteredReports.map((report) => (
                <article className="report-item" key={report.id}>
                  <div className="report-number">#{report.id}</div>

                  <div className="report-details">
                    <p>{report.description}</p>

                    <span>
                      <MapPin size={14} />
                      {report.location || "Location not provided"}
                    </span>

                    <small>
                      Status: <strong>{report.status}</strong>
                    </small>

                    {analyses[report.id] && (
                      <div className="analysis-result">
                        <strong>AI Analysis</strong>

                        <div className="analysis-tags">
                          <span>{analyses[report.id].category}</span>

                          <span className="urgency">
                            {analyses[report.id].urgency} urgency
                          </span>
                        </div>

                        <p>{analyses[report.id].summary}</p>

                        <small>
                          Needs:{" "}
                          {Array.isArray(analyses[report.id].needs)
                            ? analyses[report.id].needs.join(", ")
                            : analyses[report.id].needs}
                        </small>

                        <ResourceSuggestions
                          analysis={analyses[report.id]}
                        />
                      </div>
                    )}

                    {similarReports[report.id] && (
                      <div
                        style={{
                          marginTop: "15px",
                          padding: "14px",
                          borderRadius: "10px",
                          background: "#f1f7f2",
                          border: "1px solid #d8e9dc",
                        }}
                      >
                        <strong style={{ color: "#26734d" }}>
                          <Copy
                            size={16}
                            style={{
                              display: "inline",
                              verticalAlign: "middle",
                              marginRight: "6px",
                            }}
                          />
                          Similar Report Results
                        </strong>

                        {similarReports[report.id].length === 0 ? (
                          <p style={{ fontSize: "13px" }}>
                            No similar reports found.
                          </p>
                        ) : (
                          similarReports[report.id].map((similar) => (
                            <div
                              key={similar.report_id}
                              style={{
                                padding: "11px",
                                marginTop: "8px",
                                background: "#fff",
                                borderRadius: "8px",
                                border: "1px solid #e2e9e3",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  gap: "10px",
                                  flexWrap: "wrap",
                                }}
                              >
                                <strong>Report #{similar.report_id}</strong>

                                <strong
                                  style={{
                                    fontSize: "12px",
                                    color: similar.potential_duplicate
                                      ? "#b74740"
                                      : "#26734d",
                                  }}
                                >
                                  {similar.similarity_percentage}% similar
                                </strong>
                              </div>

                              <p style={{ fontSize: "13px" }}>
                                {similar.description}
                              </p>

                              <small>
                                Location: {similar.location || "Not provided"}
                                {" · "}
                                Status: {similar.status}
                              </small>

                              {similar.potential_duplicate && (
                                <div
                                  style={{
                                    marginTop: "8px",
                                    padding: "7px",
                                    borderRadius: "6px",
                                    background: "#fbe9e7",
                                    color: "#a63832",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                  }}
                                >
                                  <AlertTriangle
                                    size={14}
                                    style={{
                                      display: "inline",
                                      verticalAlign: "middle",
                                      marginRight: "5px",
                                    }}
                                  />
                                  Potential duplicate — human review required
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {report.status === "Pending Verification" ? (
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginTop: "14px",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleVerification(report.id, "Verified")
                          }
                          disabled={verifying !== null}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "7px",
                            padding: "9px 15px",
                            border: "none",
                            borderRadius: "8px",
                            background: "#26734d",
                            color: "#fff",
                            cursor: "pointer",
                            opacity: verifying !== null ? 0.6 : 1,
                          }}
                        >
                          <Check size={16} />

                          {verifying?.reportId === report.id &&
                          verifying?.status === "Verified"
                            ? "Verifying..."
                            : "Verify"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleVerification(report.id, "Rejected")
                          }
                          disabled={verifying !== null}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "7px",
                            padding: "9px 15px",
                            border: "none",
                            borderRadius: "8px",
                            background: "#b74740",
                            color: "#fff",
                            cursor: "pointer",
                            opacity: verifying !== null ? 0.6 : 1,
                          }}
                        >
                          <X size={16} />

                          {verifying?.reportId === report.id &&
                          verifying?.status === "Rejected"
                            ? "Rejecting..."
                            : "Reject"}
                        </button>
                      </div>
                    ) : (
                      <div style={{ marginTop: "12px" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "7px 11px",
                            borderRadius: "7px",
                            background:
                              report.status === "Verified"
                                ? "#e5f4e9"
                                : "#fbe9e7",
                            color:
                              report.status === "Verified"
                                ? "#26734d"
                                : "#a63832",
                            fontSize: "13px",
                            fontWeight: 600,
                          }}
                        >
                          {report.status === "Verified" ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <X size={15} />
                          )}

                          {report.status}
                        </span>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      minWidth: "145px",
                    }}
                  >
                    <button
                      className="analyze-btn"
                      onClick={() => handleAnalyze(report.id)}
                      disabled={analyzing === report.id}
                    >
                      <BrainCircuit size={16} />
                      {analyzing === report.id
                        ? "Analyzing..."
                        : "Analyze"}
                    </button>

                    <button
                      type="button"
                      className="analyze-btn"
                      onClick={() => handleFindSimilar(report.id)}
                      disabled={checkingSimilar[report.id]}
                      style={{
                        background: "#e9f3eb",
                        color: "#26734d",
                        border: "1px solid #cfe2d3",
                      }}
                    >
                      <Copy size={16} />
                      {checkingSimilar[report.id]
                        ? "Checking..."
                        : "Find Similar"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer>
          Community Signal — Turning community voices into community action.
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
