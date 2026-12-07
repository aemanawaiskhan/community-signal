
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";

const cityCoordinates = {
  lahore: [31.5204, 74.3587],
  karachi: [24.8607, 67.0011],
  islamabad: [33.6844, 73.0479],
  rawalpindi: [33.5651, 73.0169],
  peshawar: [34.0151, 71.5249],
  quetta: [30.1798, 66.975],
  multan: [30.1575, 71.5249],
  faisalabad: [31.4504, 73.135],
  hyderabad: [25.396, 68.3578],
  sialkot: [32.4945, 74.5229],
  gujranwala: [32.1877, 74.1945],
  bahawalpur: [29.3956, 71.6836],
};

function findCity(location) {
  if (!location) return null;

  const normalized = location.toLowerCase();

  return Object.keys(cityCoordinates).find((city) =>
    normalized.includes(city)
  );
}

export default function IncidentMap({ reports = [], analyses = {} }) {
  const mappedReports = reports
    .map((report) => ({
      ...report,
      city: findCity(report.location),
    }))
    .filter((report) => report.city);

  return (
    <section className="panel map-panel">
      <div className="panel-heading">
        <div>
          <span className="section-tag">GEOGRAPHIC OVERVIEW</span>
          <h3>Community Needs Map</h3>
          <p>Approximate city-level locations of submitted reports.</p>
        </div>

        <div className="heading-icon">
          <MapPin size={24} />
        </div>
      </div>

      <div className="map-container">
        <MapContainer
          center={[30.3753, 69.3451]}
          zoom={5}
          scrollWheelZoom={true}
          className="incident-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {mappedReports.map((report) => {
            const urgency = analyses[report.id]?.urgency;

            const markerColor =
              urgency === "Critical"
                ? "#c94c43"
                : urgency === "High"
                ? "#df923c"
                : "#39835a";

            return (
              <CircleMarker
                key={report.id}
                center={cityCoordinates[report.city]}
                radius={9}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: markerColor,
                  fillOpacity: 0.9,
                }}
              >
                <Popup>
                  <strong>Report #{report.id}</strong>
                  <br />
                  Location: {report.city}
                  <br />
                  Status: {report.status}
                  <br />
                  Urgency: {urgency || "Not analyzed"}
                  <br />
                  {report.description}
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      <div className="map-legend">
        <span><i className="legend-dot green-dot"></i> Report</span>
        <span><i className="legend-dot orange-dot"></i> High urgency</span>
        <span><i className="legend-dot red-dot"></i> Critical urgency</span>
      </div>

      <p className="map-disclaimer">
        Pins show approximate city centres, not exact incident locations.
        Unrecognized locations are not pinned.
      </p>

      <div className="map-count">
        Showing {mappedReports.length} of {reports.length} reports on the map.
      </div>
    </section>
  );
}
