"use client";

import { useEffect, useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  GeoJSON,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Layers } from "lucide-react";

const createPinIcon = (type) => {
  const isStart = type === "start";
  const color = isStart ? "#2DD4BF" : "#F05A28";
  const label = isStart ? "A" : "B";

  return L.divIcon({
    className: "",
    iconSize: [34, 40],
    iconAnchor: [17, 36],
    html: `
      <div style="position:relative;width:34px;height:40px;display:flex;flex-direction:column;align-items:center;">
        <div style="width:28px;height:28px;border-radius:9999px;background:#0E1116;border:3px solid ${color};color:${color};font-family:var(--font-jetbrains-mono),monospace;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,0.55);">${label}</div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid ${color};margin-top:-1px;"></div>
      </div>
    `,
  });
};

const TILE_LAYERS = {
  street: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

function MapResizeFix() {
  const map = useMap();

  useEffect(() => {
    const refresh = () => map.invalidateSize();
    refresh();
    const t1 = setTimeout(refresh, 100);
    const t2 = setTimeout(refresh, 300);

    const container = map.getContainer();
    let observer;
    if (typeof ResizeObserver !== "undefined" && container) {
      observer = new ResizeObserver(refresh);
      observer.observe(container);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      observer?.disconnect();
    };
  }, [map]);

  return null;
}

function MapClickListener({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapViewSync({ startLoc, destLoc }) {
  const map = useMap();

  useEffect(() => {
    const hasStart = Boolean(startLoc?.coords);
    const hasDest = Boolean(destLoc?.coords);

    if (hasStart && hasDest) {
      const bounds = L.latLngBounds(
        [startLoc.coords.lat, startLoc.coords.lng],
        [destLoc.coords.lat, destLoc.coords.lng]
      );
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    } else if (hasStart) {
      map.flyTo([startLoc.coords.lat, startLoc.coords.lng], 13, {
        duration: 0.6,
      });
    } else if (hasDest) {
      map.flyTo([destLoc.coords.lat, destLoc.coords.lng], 13, {
        duration: 0.6,
      });
    }
  }, [
    map,
    startLoc?.coords?.lat,
    startLoc?.coords?.lng,
    destLoc?.coords?.lat,
    destLoc?.coords?.lng,
  ]);

  return null;
}

export default function RoutePickerMap({
  startLoc,
  destLoc,
  routeGeoJSON,
  activePin,
  onPickLocation,
  className = "h-[340px] sm:h-[380px]",
}) {
  const [tileMode, setTileMode] = useState("street");
  const tile = TILE_LAYERS[tileMode];

  const startIcon = useMemo(() => createPinIcon("start"), []);
  const destIcon = useMemo(() => createPinIcon("dest"), []);

  const initialCenter = startLoc?.coords
    ? [startLoc.coords.lat, startLoc.coords.lng]
    : destLoc?.coords
      ? [destLoc.coords.lat, destLoc.coords.lng]
      : [19.076, 72.8777];

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border border-line-strong bg-ground z-0 ${className}`}
    >
      {/* Tile Switcher */}
      <button
        type="button"
        onClick={() =>
          setTileMode((prev) => (prev === "street" ? "dark" : "street"))
        }
        className="absolute top-3 right-3 z-[1000] px-2.5 py-1.5 rounded-lg bg-surface/95 border border-line-strong text-ink hover:text-signal text-xs font-semibold flex items-center gap-1.5 shadow-lg transition-colors"
      >
        <Layers className="h-3.5 w-3.5" />
        {tileMode === "street" ? "Dark Topo" : "Street"}
      </button>

      {/* Active Mode Hint */}
      <div className="absolute bottom-3 left-3 z-[1000] px-3 py-1.5 rounded-lg bg-surface/95 border border-line-strong text-[11px] font-medium text-ink shadow-lg pointer-events-none flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            activePin === "start" ? "bg-topo" : "bg-signal"
          }`}
        />
        Click map to set{" "}
        <span className="font-bold">
          {activePin === "start" ? "Start (A)" : "Destination (B)"}
        </span>
      </div>

      <MapContainer
        center={initialCenter}
        zoom={11}
        className="h-full w-full"
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
      >
        <TileLayer
          key={tileMode}
          url={tile.url}
          attribution={tile.attribution}
          keepBuffer={4}
        />

        <MapResizeFix />
        <MapClickListener
          onMapClick={(lat, lng) => onPickLocation(activePin, lat, lng)}
        />
        <MapViewSync startLoc={startLoc} destLoc={destLoc} />

        {startLoc?.coords && (
          <Marker
            position={[startLoc.coords.lat, startLoc.coords.lng]}
            icon={startIcon}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const pos = e.target.getLatLng();
                onPickLocation("start", pos.lat, pos.lng);
              },
            }}
          />
        )}

        {destLoc?.coords && (
          <Marker
            position={[destLoc.coords.lat, destLoc.coords.lng]}
            icon={destIcon}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const pos = e.target.getLatLng();
                onPickLocation("dest", pos.lat, pos.lng);
              },
            }}
          />
        )}

        {routeGeoJSON && (
          <>
            <GeoJSON
              key={`casing-${JSON.stringify(routeGeoJSON.coordinates?.slice(0, 2))}`}
              data={routeGeoJSON}
              style={{
                color: "#0284C7",
                weight: 10,
                opacity: 0.32,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
            <GeoJSON
              key={`fill-${JSON.stringify(routeGeoJSON.coordinates?.slice(0, 2))}`}
              data={routeGeoJSON}
              style={{
                color: "#38BDF8",
                weight: 6,
                opacity: 0.85,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
}
