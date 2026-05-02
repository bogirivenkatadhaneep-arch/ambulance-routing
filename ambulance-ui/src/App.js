import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// --- ICON DEFINITIONS ---

// 1. Hospital Icon (Standard)
const hospitalIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/883/883356.png", 
  iconSize: [38, 38], iconAnchor: [19, 38],
});

// 2. BRIGHT AMBULANCE EMOJI (For the two Stations)
const brightStationIcon = new L.DivIcon({
  className: 'bright-station-marker',
  html: `<div style="
    font-size: 32px; 
    filter: drop-shadow(0 0 12px rgba(255, 255, 255, 1)) brightness(1.6) saturate(1.6);
    display: flex;
    justify-content: center;
    align-items: center;
    animation: glow-pulse 1.5s infinite;
  ">🚑</div>`,
  iconSize: [40, 40], 
  iconAnchor: [20, 20]
});

// 3. ORIGINAL RED PULSING NODE (For intermediate nodes)
const redPulseIcon = new L.DivIcon({
  className: 'red-node',
  html: `<div class="pulse-red"></div>`,
  iconSize: [16, 16], iconAnchor: [8, 8]
});

function MapFocus({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 14); }, [center, map]);
  return null;
}

export default function App() {
  const [algo, setAlgo] = useState("BFS");
  const [condition, setCondition] = useState("Stable Patient");
  const [results, setResults] = useState([]);
  const [coords, setCoords] = useState({});
  const [activePath, setActivePath] = useState([]);
  const [focusPoint, setFocusPoint] = useState([16.48, 80.62]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5001/navigate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ algo, condition }),
        });
        const data = await response.json();
        setResults(data.results);
        setCoords(data.coords);
        if (data.results.length > 0) {
          setActivePath(data.results[0].path);
          setFocusPoint(data.coords[data.results[0].hospital]);
        }
      } catch (err) {
        console.error("Backend offline. Make sure app.py is running on port 5001.");
      }
    };
    fetchData();
  }, [algo, condition]);

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      <style>{`
        .pulse-red {
          background: #ff3333; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white;
          box-shadow: 0 0 0 rgba(255, 51, 51, 0.7); animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(255, 51, 51, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(255, 51, 51, 0); }
          100% { box-shadow: 0 0 0 0 rgba(255, 51, 51, 0); }
        }
        @keyframes glow-pulse {
          0% { filter: drop-shadow(0 0 8px white) brightness(1.3); transform: scale(1); }
          50% { filter: drop-shadow(0 0 20px white) brightness(1.8); transform: scale(1.1); }
          100% { filter: drop-shadow(0 0 8px white) brightness(1.3); transform: scale(1); }
        }
      `}</style>

      {/* Sidebar UI */}
      <div style={{ width: "350px", padding: "20px", borderRight: "1px solid #eee", overflowY: "auto", background: "#fff" }}>
        <h2 style={{ color: "#d63031", marginBottom: "5px" }}>🚑 LifeFlow Navigator</h2>
        
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <div style={{ flex: 1, background: "#fff5f5", padding: "10px", borderRadius: "8px", border: "1px solid #feb2b2" }}>
            <small style={{ color: "#c53030", fontWeight: "bold" }}>AMBULANCES</small>
            <div style={{ fontSize: "16px", fontWeight: "bold" }}>02 Active</div>
          </div>
          <div style={{ flex: 1, background: "#f0fff4", padding: "10px", borderRadius: "8px", border: "1px solid #9ae6b4" }}>
            <small style={{ color: "#276749", fontWeight: "bold" }}>SYSTEM</small>
            <div style={{ fontSize: "16px", fontWeight: "bold" }}>Online</div>
          </div>
        </div>

        <div style={{ background: "#f8f9fa", padding: "15px", borderRadius: "8px", marginBottom: "20px" }}>
          <label><b>Algorithm:</b></label>
          <select value={algo} onChange={e => setAlgo(e.target.value)} style={{ width: "100%", padding: "8px", marginBottom: "12px" }}>
            <option value="BFS">BFS (Fastest)</option>
            <option value="DFS">DFS (Explore)</option>
          </select>
          <label><b>Condition:</b></label>
          <select value={condition} onChange={e => setCondition(e.target.value)} style={{ width: "100%", padding: "8px" }}>
            <option value="Stable Patient">Stable Patient</option>
            <option value="Critical Condition">Critical Condition</option>
          </select>
        </div>
        
        <h3>📍 Nav Results</h3>
        {results.map((r, i) => (
          <div key={i} onClick={() => { setActivePath(r.path); setFocusPoint(coords[r.hospital]); }} 
               style={{ 
                 padding: "12px", marginBottom: "8px", borderRadius: "8px", cursor: "pointer", 
                 background: activePath[activePath.length-1] === r.hospital ? "#e7f3ff" : "#fff", 
                 border: activePath[activePath.length-1] === r.hospital ? "1px solid #3182ce" : "1px solid #eee"
               }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <b>{r.hospital.replace(/_/g, ' ')}</b>
              <span style={{ color: "#d63031", fontWeight: "bold" }}>{r.dist} MINS</span>
            </div>
          </div>
        ))}
      </div>

      {/* Map View */}
      <div style={{ flex: 1 }}>
        <MapContainer center={focusPoint} zoom={13} style={{ height: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapFocus center={focusPoint} />
          
          {Object.entries(coords).map(([name, pos]) => {
            let icon = redPulseIcon; // Default to red pulsing circle
            
            // Check specifically for the Stations to apply the 🚑 Emoji
            if (name === "Station_Vaddeswaram" || name === "Station_BenzCircle") {
              icon = brightStationIcon;
            } 
            // Check for Hospitals
            else if (name.includes("Hosp") || name.includes("GGH")) {
              icon = hospitalIcon;
            }
            
            return (
              <Marker key={name} position={pos} icon={icon}>
                <Popup>{name.replace(/_/g, ' ')}</Popup>
              </Marker>
            );
          })}

          {activePath.length > 0 && (
            <Polyline positions={activePath.map(n => coords[n])} color="#2ecc71" weight={7} opacity={0.8} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}