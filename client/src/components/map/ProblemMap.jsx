import { MapContainer, TileLayer } from "react-leaflet";
import ProblemMarker from "./ProblemMarker.jsx";
import Heatmap from "./Heatmap.jsx";

const DHAKA_CENTER = [23.8103, 90.4125];

const SEVERITY_WEIGHT = { Low: 0.25, Medium: 0.5, High: 0.75, Critical: 1 };

export default function ProblemMap({ reports, mode = "markers", height = "500px" }) {
  const heatPoints = reports.map((r) => [r.latitude, r.longitude, SEVERITY_WEIGHT[r.severity] || 0.4]);

  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border border-slate-200">
      <MapContainer center={DHAKA_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mode === "markers"
          ? reports.map((r) => <ProblemMarker key={r._id} report={r} />)
          : <Heatmap points={heatPoints} />}
      </MapContainer>
    </div>
  );
}
