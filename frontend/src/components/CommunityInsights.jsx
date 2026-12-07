
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Activity,
} from "lucide-react";

const CATEGORIES = ["Water", "Food", "Medical", "Shelter", "Rescue", "Other"];
const URGENCY_LEVELS = ["Critical", "High", "Medium", "Low"];

const urgencyColors = {
  Critical: "#c94b43",
  High: "#e58b39",
  Medium: "#d6ad43",
  Low: "#43845a",
};

export default function CommunityInsights({ reports, analyses }) {
  const analyzedReports = reports.filter(
    (report) => analyses[report.id]
  );

  const categoryCounts = CATEGORIES.map((category) => ({
    name: category,
    count: analyzedReports.filter(
      (report) => analyses[report.id]?.category === category
    ).length,
  }));

  const urgencyCounts = URGENCY_LEVELS.map((level) => ({
    name: level,
    count: analyzedReports.filter(
      (report) => analyses[report.id]?.urgency === level
    ).length,
  }));

  const totalAnalyzed = analyzedReports.length;

  const totalUrgent = urgencyCounts
    .filter((item) => item.name === "Critical" || item.name === "High")
    .reduce((sum, item) => sum + item.count, 0);

  const mostCommonCategory = [...categoryCounts].sort(
    (a, b) => b.count - a.count
  )[0];

  const maximumCategory = Math.max(
    1,
    ...categoryCounts.map((item) => item.count)
  );

  const maximumUrgency = Math.max(
    1,
    ...urgencyCounts.map((item) => item.count)
  );

  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #e5ebe6",
        borderRadius: "14px",
        padding: "22px",
        marginBottom: "24px",
        boxShadow: "0 3px 12px rgba(30, 60, 40, 0.04)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "15px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        <div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1px",
              color: "#43845a",
            }}
          >
            DATA OVERVIEW
          </span>
          <h3 style={{ margin: "6px 0", color: "#263d2d" }}>
            Community Needs Insights
          </h3>
          <p style={{ margin: 0, color: "#78847b", fontSize: "13px" }}>
            A summary of AI-analyzed community reports.
          </p>
        </div>

        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#e8f3ea",
            color: "#34734a",
          }}
        >
          <BarChart3 size={24} />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "13px",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            padding: "16px",
            borderRadius: "10px",
            background: "#f3f8f4",
          }}
        >
          <Activity size={19} color="#43845a" />
          <p style={{ margin: "9px 0 3px", fontSize: "12px", color: "#718075" }}>
            Analyzed Reports
          </p>
          <strong style={{ fontSize: "25px", color: "#263d2d" }}>
            {totalAnalyzed}
          </strong>
        </div>

        <div
          style={{
            padding: "16px",
            borderRadius: "10px",
            background: "#fff5ed",
          }}
        >
          <AlertTriangle size={19} color="#d47b32" />
          <p style={{ margin: "9px 0 3px", fontSize: "12px", color: "#718075" }}>
            Critical / High
          </p>
          <strong style={{ fontSize: "25px", color: "#263d2d" }}>
            {totalUrgent}
          </strong>
        </div>

        <div
          style={{
            padding: "16px",
            borderRadius: "10px",
            background: "#f1f5fb",
          }}
        >
          <TrendingUp size={19} color="#587da9" />
          <p style={{ margin: "9px 0 3px", fontSize: "12px", color: "#718075" }}>
            Most Reported Need
          </p>
          <strong style={{ fontSize: "20px", color: "#263d2d" }}>
            {totalAnalyzed > 0 && mostCommonCategory?.count > 0
              ? mostCommonCategory.name
              : "—"}
          </strong>
        </div>

        <div
          style={{
            padding: "16px",
            borderRadius: "10px",
            background: "#f3f8f4",
          }}
        >
          <CheckCircle2 size={19} color="#43845a" />
          <p style={{ margin: "9px 0 3px", fontSize: "12px", color: "#718075" }}>
            Awaiting AI Analysis
          </p>
          <strong style={{ fontSize: "25px", color: "#263d2d" }}>
            {reports.length - totalAnalyzed}
          </strong>
        </div>
      </div>

      {totalAnalyzed === 0 ? (
        <div
          style={{
            padding: "25px 15px",
            textAlign: "center",
            background: "#f7f9f7",
            borderRadius: "10px",
            color: "#718075",
          }}
        >
          <BarChart3 size={30} />
          <p style={{ fontWeight: 600, color: "#405448" }}>
            No analyzed reports yet
          </p>
          <p style={{ fontSize: "13px", marginBottom: 0 }}>
            Analyze community reports to see category and urgency insights.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "25px",
          }}
        >
          <div>
            <h4 style={{ color: "#34483a", margin: "0 0 17px" }}>
              Reports by Category
            </h4>

            {categoryCounts.map((item) => (
              <div key={item.name} style={{ marginBottom: "15px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "13px",
                    marginBottom: "6px",
                    color: "#526257",
                  }}
                >
                  <span>{item.name}</span>
                  <strong>{item.count}</strong>
                </div>

                <div
                  style={{
                    height: "9px",
                    borderRadius: "20px",
                    background: "#edf1ed",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(item.count / maximumCategory) * 100}%`,
                      height: "100%",
                      borderRadius: "20px",
                      background: "#55966a",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <h4 style={{ color: "#34483a", margin: "0 0 17px" }}>
              Reports by Urgency
            </h4>

            {urgencyCounts.map((item) => (
              <div key={item.name} style={{ marginBottom: "15px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "13px",
                    marginBottom: "6px",
                    color: "#526257",
                  }}
                >
                  <span>{item.name}</span>
                  <strong>{item.count}</strong>
                </div>

                <div
                  style={{
                    height: "9px",
                    borderRadius: "20px",
                    background: "#edf1ed",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(item.count / maximumUrgency) * 100}%`,
                      height: "100%",
                      borderRadius: "20px",
                      background: urgencyColors[item.name],
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <p
        style={{
          margin: "20px 0 0",
          paddingTop: "12px",
          borderTop: "1px solid #e8eee9",
          fontSize: "11px",
          color: "#78847b",
          lineHeight: 1.5,
        }}
      >
        Insights are calculated from saved AI analyses. Urgency levels are
        suggestions and should be reviewed by a human coordinator.
      </p>
    </section>
  );
}
