"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";

interface MapItem {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  latitude: number;
  longitude: number;
  category?: string;
  severity?: string;
  type?: string;
  capacity?: number;
  occupied?: number;
  availableBeds?: number;
  totalBeds?: number;
  status?: string;
  hasDoctors?: boolean;
  isPetFriendly?: boolean;
  isAccessible?: boolean;
  icuBeds?: number;
  availableIcu?: number;
}

interface GisMapProps {
  activeLayer: string; // "all" | "fire" | "flood" | "cyclone" | "infrastructure"
  onItemSelect?: (item: any) => void;
  selectedItem?: any;
  incidents: MapItem[];
  shelters: MapItem[];
  hospitals: MapItem[];
  predictions: any[];
}

export default function GisMap({
  activeLayer,
  onItemSelect,
  selectedItem,
  incidents,
  shelters,
  hospitals,
  predictions,
}: GisMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create Leaflet Map centered around India (national view)
    const map = L.map(mapContainerRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      zoomControl: false,
    });

    // Add zoom control at bottom-right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Add dark CartoDB Voyager tiles (dark theme style)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://carto.com/">CartoDB</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);
    overlayLayerRef.current = L.layerGroup().addTo(map);
    
    setMapLoaded(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update map markers when data changes
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !markersLayerRef.current || !overlayLayerRef.current) return;

    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    const overlayLayer = overlayLayerRef.current;

    // Clear existing elements
    markersLayer.clearLayers();
    overlayLayer.clearLayers();
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }

    // --- DRAW PREDICTION OVERLAYS (FLOOD POLYGONS & CYCLONE TRACKS) ---
    predictions.forEach((pred) => {
      if (activeLayer !== "all" && activeLayer !== pred.type.toLowerCase()) return;

      if (pred.boundaryJson) {
        try {
          const coords = JSON.parse(pred.boundaryJson);
          // Convert array of [lng, lat] to [lat, lng] for leaflet
          const latLngs = coords.map((c: number[]) => [c[1], c[0]]);

          if (pred.type === "FLOOD") {
            L.polygon(latLngs, {
              color: "#3b82f6",
              fillColor: "#3b82f6",
              fillOpacity: 0.25,
              weight: 2,
              dashArray: "4, 8",
            })
              .addTo(overlayLayer)
              .bindPopup(`<b>AI Flood Forecast</b><br/>Confidence: ${Math.round(pred.confidenceScore * 100)}%<br/>Timeline: ${pred.expectedTimeline}`);
          } else if (pred.type === "CYCLONE") {
            // Draw cyclone track polyline
            L.polyline(latLngs, {
              color: "#f59e0b",
              weight: 3,
              dashArray: "5, 5",
            }).addTo(overlayLayer);

            // Draw cyclone envelope buffer rings
            latLngs.forEach((coord: any, idx: number) => {
              L.circle(coord, {
                radius: 1200 - idx * 100,
                color: "rgba(245, 158, 11, 0.3)",
                fillColor: "#f59e0b",
                fillOpacity: 0.05,
                weight: 1,
              }).addTo(overlayLayer);
            });
          }
        } catch (e) {
          console.error("Failed to parse prediction boundary", e);
        }
      }
    });

    // --- DRAW INCIDENTS (REPORTS) ---
    incidents.forEach((inc) => {
      const isFire = inc.category === "FIRE";
      const isFlood = inc.category === "FLOOD";
      if (activeLayer !== "all" && activeLayer !== (isFire ? "fire" : isFlood ? "flood" : "infrastructure")) return;

      // Define custom HTML div marker with CSS animation
      const severityColor = 
        inc.severity === "CRITICAL" ? "bg-red-500 shadow-[0_0_12px_#ef4444]" :
        inc.severity === "HIGH" ? "bg-amber-500 shadow-[0_0_10px_#f59e0b]" : "bg-blue-500";

      const iconHtml = `
        <div class="relative flex items-center justify-center w-8 h-8">
          <div class="absolute w-6 h-6 rounded-full opacity-40 animate-ping ${
            isFire ? "bg-red-500" : isFlood ? "bg-blue-500" : "bg-amber-500"
          }"></div>
          <div class="w-3.5 h-3.5 rounded-full ${severityColor} border-2 border-white"></div>
        </div>
      `;

      const markerIcon = L.divIcon({
        html: iconHtml,
        className: "custom-div-icon",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      L.marker([inc.latitude, inc.longitude], { icon: markerIcon })
        .addTo(markersLayer)
        .bindPopup(`
          <div class="text-slate-800 p-1">
            <h4 class="font-bold border-b pb-1 mb-1">${inc.title}</h4>
            <p class="text-xs text-slate-600 mb-1">${inc.description}</p>
            <div class="flex items-center gap-1.5 mt-1">
              <span class="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-red-100 text-red-800">${inc.category}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-amber-100 text-amber-800">${inc.severity}</span>
            </div>
          </div>
        `)
        .on("click", () => {
          if (onItemSelect) onItemSelect(inc);
        });
    });

    // --- DRAW SHELTERS ---
    if (activeLayer === "all" || activeLayer === "infrastructure") {
      shelters.forEach((she) => {
        const fullPct = she.occupied && she.capacity ? (she.occupied / she.capacity) * 100 : 0;
        const color = fullPct > 90 ? "bg-red-500" : fullPct > 60 ? "bg-amber-500" : "bg-emerald-500";

        const iconHtml = `
          <div class="relative flex items-center justify-center w-7 h-7 bg-slate-900 border border-slate-700 rounded-lg shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 12l9-9 9 9M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>
            <div class="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full border border-slate-900 ${color}"></div>
          </div>
        `;

        const markerIcon = L.divIcon({
          html: iconHtml,
          className: "custom-div-icon",
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        L.marker([she.latitude, she.longitude], { icon: markerIcon })
          .addTo(markersLayer)
          .bindPopup(`
            <div class="text-slate-800 p-1">
              <h4 class="font-bold border-b pb-1 mb-1">${she.name}</h4>
              <p class="text-xs">Capacity: <b>${she.occupied}/${she.capacity}</b> (${Math.round(fullPct)}% full)</p>
              <div class="grid grid-cols-2 gap-1 mt-2 text-[10px]">
                <div class="flex items-center gap-1">🟢 Doctors: ${she.hasDoctors ? "Yes" : "No"}</div>
                <div class="flex items-center gap-1">🐕 Pets: ${she.isPetFriendly ? "Yes" : "No"}</div>
              </div>
            </div>
          `)
          .on("click", () => {
            if (onItemSelect) onItemSelect(she);
          });
      });
    }

    // --- DRAW HOSPITALS ---
    if (activeLayer === "all" || activeLayer === "infrastructure") {
      hospitals.forEach((hos) => {
        const fullPct = hos.availableBeds && hos.totalBeds ? (1 - hos.availableBeds / hos.totalBeds) * 100 : 0;
        const color = fullPct > 90 ? "bg-red-500" : "bg-cyan-500";

        const iconHtml = `
          <div class="relative flex items-center justify-center w-7 h-7 bg-slate-900 border border-slate-700 rounded-lg shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
            <div class="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full border border-slate-900 ${color}"></div>
          </div>
        `;

        const markerIcon = L.divIcon({
          html: iconHtml,
          className: "custom-div-icon",
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        L.marker([hos.latitude, hos.longitude], { icon: markerIcon })
          .addTo(markersLayer)
          .bindPopup(`
            <div class="text-slate-800 p-1">
              <h4 class="font-bold border-b pb-1 mb-1">${hos.name}</h4>
              <p class="text-xs">Avail Beds: <b>${hos.availableBeds || 0}/${hos.totalBeds || 0}</b></p>
              <p class="text-xs mt-0.5">ICU Occupancy: <b>${(hos.icuBeds || 0) - (hos.availableIcu || 0)}/${hos.icuBeds || 0}</b></p>
            </div>
          `)
          .on("click", () => {
            if (onItemSelect) onItemSelect(hos);
          });
      });
    }

  }, [mapLoaded, activeLayer, incidents, shelters, hospitals, predictions]);

  // Handle zooming/centering to selected item & drawing route
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !selectedItem) return;

    const map = mapRef.current;
    
    // Smooth pan to coordinates
    map.setView([selectedItem.latitude, selectedItem.longitude], 14, {
      animate: true,
      duration: 1.5,
    });

    // If it's an incident, find nearest shelter and draw a route
    if (selectedItem.category && shelters.length > 0) {
      if (routeLayerRef.current) {
        routeLayerRef.current.remove();
      }

      // Calculate nearest shelter
      let nearestShelter = shelters[0];
      let minDistance = Infinity;

      shelters.forEach((shelter) => {
        const dx = shelter.latitude - selectedItem.latitude;
        const dy = shelter.longitude - selectedItem.longitude;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDistance) {
          minDistance = dist;
          nearestShelter = shelter;
        }
      });

      // Draw routing vector line
      const routePoints: L.LatLngTuple[] = [
        [selectedItem.latitude, selectedItem.longitude],
        // Insert a simulated grid routing bend to make the path follow street grids (SpaceX/Palantir aesthetic)
        [selectedItem.latitude, nearestShelter.longitude],
        [nearestShelter.latitude, nearestShelter.longitude],
      ];

      const routeLine = L.polyline(routePoints, {
        color: "#10b981",
        weight: 3,
        opacity: 0.8,
        dashArray: "6, 6",
      }).addTo(map);

      routeLayerRef.current = routeLine;

      // Add a popup on the route path
      routeLine.bindPopup(`<b>Emergency Evacuation Route</b><br/>Connecting incident to nearest refuge: ${nearestShelter.name}`).openPopup();
    }
  }, [selectedItem, mapLoaded, shelters]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
      <div ref={mapContainerRef} className="w-full h-full" />
      
      {/* Map HUD Legend panel */}
      <div className="absolute bottom-6 left-6 z-[1000] glass-panel p-4 rounded-xl text-xs space-y-2 border border-white/10 pointer-events-auto">
        <h5 className="font-bold tracking-widest text-[10px] text-slate-400 uppercase border-b border-white/5 pb-1 mb-2">GIS Telemetry Legend</h5>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse inline-block"></span>
          <span>Active Critical Fire Zone</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse inline-block"></span>
          <span>Urban Flood Boundaries</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center text-emerald-400 text-[10px] font-bold">🏠</span>
          <span>Civic Refuges (Shelters)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-3 h-3 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center text-cyan-400 text-[10px] font-bold">✚</span>
          <span>Trauma Center Facilities</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <span className="w-6 h-0.5 border-t border-dashed border-emerald-400 inline-block"></span>
          <span>Active Evacuation Route Vector</span>
        </div>
      </div>
    </div>
  );
}
