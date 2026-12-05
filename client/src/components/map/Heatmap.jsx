import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";

/**
 * `points` is an array of [lat, lng, intensity] triples. leaflet.heat
 * isn't a React component — it works directly against the underlying
 * Leaflet map instance — so this renders nothing itself and just
 * imperatively adds/removes a heat layer whenever the point set changes.
 */
export default function Heatmap({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return undefined;

    const heatLayer = L.heatLayer(points, {
      radius: 28,
      blur: 22,
      maxZoom: 15,
      gradient: { 0.2: "#45cd82", 0.5: "#f59e0b", 0.8: "#f97316", 1.0: "#ef4444" },
    });
    heatLayer.addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);

  return null;
}
