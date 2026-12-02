import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { LocateFixed } from "lucide-react";

const DHAKA_CENTER = [23.8103, 90.4125];

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/**
 * Lets the user click anywhere on the map to drop a pin, used to set
 * latitude/longitude on the report form. `value` is {lat, lng} | null.
 */
export default function LocationPicker({ value, onChange }) {
  const [locating, setLocating] = useState(false);

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 }
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-slate-500">Click on the map to mark the exact location.</p>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-800 disabled:opacity-50"
        >
          <LocateFixed className="w-3.5 h-3.5" />
          {locating ? "Locating..." : "Use my location"}
        </button>
      </div>
      <div className="h-72 rounded-xl overflow-hidden border border-slate-200">
        <MapContainer center={DHAKA_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          {value?.lat && value?.lng && <Marker position={[value.lat, value.lng]} />}
        </MapContainer>
      </div>
      {value?.lat && value?.lng ? (
        <p className="text-xs text-slate-400 mt-1">
          Selected: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      ) : (
        <p className="text-xs text-amber-600 mt-1">No location selected yet.</p>
      )}
    </div>
  );
}
