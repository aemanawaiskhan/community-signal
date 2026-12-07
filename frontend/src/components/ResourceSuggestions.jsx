
import {
  Package,
  Droplets,
  Utensils,
  HeartPulse,
  Tent,
  LifeBuoy,
  ClipboardList,
} from "lucide-react";

const RESOURCE_GUIDE = {
  Water: {
    icon: Droplets,
    resources: [
      "Safe drinking water",
      "Water storage containers",
      "Water purification tablets",
      "Water testing supplies",
    ],
  },
  Food: {
    icon: Utensils,
    resources: [
      "Emergency food packs",
      "Ready-to-eat meals",
      "Clean food and water supplies",
      "Special food supplies when needed",
    ],
  },
  Medical: {
    icon: HeartPulse,
    resources: [
      "First-aid kits",
      "Essential medical supplies",
      "Qualified medical personnel",
      "Emergency medical transportation",
    ],
  },
  Shelter: {
    icon: Tent,
    resources: [
      "Emergency tents",
      "Blankets and bedding",
      "Tarpaulins and shelter materials",
      "Hygiene kits",
    ],
  },
  Rescue: {
    icon: LifeBuoy,
    resources: [
      "Trained rescue personnel",
      "Emergency transportation",
      "Protective equipment",
      "Communication equipment",
    ],
  },
  Other: {
    icon: ClipboardList,
    resources: [
      "Coordinator assessment",
      "Relevant emergency supplies",
      "Local support organization assistance",
    ],
  },
};

export default function ResourceSuggestions({ analysis }) {
  if (!analysis) return null;

  const category = analysis.category || "Other";
  const guide = RESOURCE_GUIDE[category] || RESOURCE_GUIDE.Other;
  const Icon = guide.icon;

  const needs = Array.isArray(analysis.needs)
    ? analysis.needs
    : typeof analysis.needs === "string"
      ? analysis.needs.split(",").map((item) => item.trim())
      : [];

  const suggestions = [...guide.resources];

  needs.forEach((need) => {
    if (
      need &&
      !suggestions.some(
        (resource) =>
          resource.toLowerCase().includes(need.toLowerCase()) ||
          need.toLowerCase().includes(resource.toLowerCase())
      )
    ) {
      suggestions.unshift(need);
    }
  });

  return (
    <div
      style={{
        marginTop: "15px",
        padding: "15px",
        border: "1px solid #dce9df",
        borderRadius: "10px",
        background: "#f6faf6",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "13px",
        }}
      >
        <div
          style={{
            width: "38px",
            height: "38px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "10px",
            background: "#e3f0e5",
            color: "#34734a",
          }}
        >
          <Icon size={19} />
        </div>

        <div>
          <h4 style={{ margin: 0, fontSize: "14px", color: "#263d2d" }}>
            Suggested Resources
          </h4>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#718075" }}>
            Recommendations for {category} needs
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gap: "9px" }}>
        {suggestions.slice(0, 6).map((resource, index) => (
          <div
            key={`${resource}-${index}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              fontSize: "13px",
              color: "#405448",
            }}
          >
            <Package size={15} color="#43845a" />
            <span>{resource}</span>
          </div>
        ))}
      </div>

      <p
        style={{
          margin: "13px 0 0",
          paddingTop: "10px",
          borderTop: "1px solid #dce9df",
          color: "#718075",
          fontSize: "11px",
          lineHeight: 1.5,
        }}
      >
        Coordinator review required. These are recommendations, not confirmed
        inventory, available supplies, or dispatch records.
      </p>
    </div>
  );
}
