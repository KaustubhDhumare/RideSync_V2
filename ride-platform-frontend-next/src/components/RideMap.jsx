"use client";

import { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  GeoJSON,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize, Minimize, Layers, Navigation, Compass, Plus, Minus } from "lucide-react";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

/**
 * Computes forward bearing (degrees clockwise from North) from point 1 to point 2.
 */
const computeBearing = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
};

/**
 * Self marker renders a Google Maps-style directional navigation arrow
 * that rotates smoothly along the rider's live heading/bearing.
 * Pack riders render a Map Teal bike icon badge.
 */
const createRiderIcon = (isSelf, heading = 0, isNavigating = false) => {
  const accent = isSelf ? "#F05A28" : "#2DD4BF";
  const ring = isSelf
    ? isNavigating
      ? "rgba(240, 90, 40, 0.32)"
      : "rgba(240, 90, 40, 0.22)"
    : "rgba(45, 212, 191, 0.24)";

  if (isSelf) {
    const size = isNavigating ? 52 : 44;
    const half = size / 2;
    const arrowSize = isNavigating ? 22 : 17;
    const beamHtml = isNavigating
      ? `<div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:18px solid transparent;border-right:18px solid transparent;border-top:26px solid rgba(240,90,40,0.22);filter:blur(2px);pointer-events:none;"></div>`
      : "";

    return L.divIcon({
      className: "",
      iconSize: [size, size],
      iconAnchor: [half, half],
      popupAnchor: [0, -half],
      html: `
        <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;transform:rotate(${heading}deg);transition:transform 0.45s cubic-bezier(0.22,1,0.36,1);">
          ${beamHtml}
          <div style="position:absolute;inset:4px;border-radius:9999px;background:${ring};"></div>
          <div style="position:relative;width:${isNavigating ? 36 : 32}px;height:${isNavigating ? 36 : 32}px;border-radius:9999px;background:#0E1116;border:2.5px solid ${accent};box-shadow:0 4px 14px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;">
            <svg xmlns="http://www.w3.org/2000/svg" width="${arrowSize}" height="${arrowSize}" viewBox="0 0 24 24" fill="${accent}" stroke="#F4F0E8" stroke-width="1.2" stroke-linejoin="round">
              <polygon points="12 2 19 21 12 17 5 21 12 2"/>
            </svg>
          </div>
        </div>
      `,
    });
  }

  return L.divIcon({
    className: "",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
    html: `
      <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;inset:0;border-radius:9999px;background:${ring};"></div>
        <div style="position:relative;width:30px;height:30px;border-radius:9999px;background:#0E1116;border:2.5px solid ${accent};box-shadow:0 4px 12px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18.5" cy="17.5" r="3.5"/>
            <circle cx="5.5" cy="17.5" r="3.5"/>
            <circle cx="15" cy="5" r="1"/>
            <path d="M12 17.5V14l-3-3 4-3 2 3h2"/>
          </svg>
        </div>
      </div>
    `,
  });
};

const createEndpointIcon = (label, color) =>
  L.divIcon({
    className: "",
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    html: `<div style="width:26px;height:26px;border-radius:9999px;background:#0E1116;border:2.5px solid ${color};color:${color};font-family:var(--font-jetbrains-mono),monospace;font-weight:700;font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,0.45);">${label}</div>`,
  });

function MapResizeSync({ trigger }) {
  const map = useMap();
  useEffect(() => {
    const refresh = () => map.invalidateSize();
    refresh();
    const t1 = setTimeout(refresh, 120);
    const t2 = setTimeout(refresh, 320);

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
  }, [map, trigger]);
  return null;
}

/**
 * Handles Google Maps-style camera following when Start Directions is active.
 * Releases lock gracefully if the user manually drags the map.
 */
function FollowController({
  isFollowing,
  selfLat,
  selfLng,
  onUserDrag,
  recenterSignal,
}) {
  const map = useMap();
  const hasSnappedRef = useRef(false);

  useMapEvents({
    dragstart() {
      if (isFollowing) {
        onUserDrag();
      }
    },
  });

  useEffect(() => {
    if (isFollowing) {
      hasSnappedRef.current = false;
    }
  }, [isFollowing, recenterSignal]);

  useEffect(() => {
    if (!isFollowing || selfLat == null || selfLng == null) return;
    if (!hasSnappedRef.current) {
      hasSnappedRef.current = true;
      map.flyTo([selfLat, selfLng], Math.max(map.getZoom(), 19), {
        animate: true,
        duration: 0.7,
      });
    } else {
      map.panTo([selfLat, selfLng], { animate: true, duration: 0.45 });
    }
  }, [map, isFollowing, selfLat, selfLng, recenterSignal]);

  return null;
}

function ZoomControls() {
  const map = useMap();

  return (
    <div className="absolute bottom-16 right-3.5 z-[1000] flex flex-col rounded-lg overflow-hidden bg-surface/95 border border-line-strong shadow-lg">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        className="p-2 text-ink hover:text-signal hover:bg-surface-raised border-b border-line transition-colors"
      >
        <Plus className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        className="p-2 text-ink hover:text-signal hover:bg-surface-raised transition-colors"
      >
        <Minus className="h-4 w-4" />
      </button>
    </div>
  );
}

const TILE_LAYERS = {
  street: {
    label: "Street",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  dark: {
    label: "Dark Topo",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

export default function RideMap({
  ride,
  riders,
  currentUserId,
  routeGeoJSON,
  isFullscreen,
  onToggleFullscreen,
}) {
  const [tileMode, setTileMode] = useState("street");
  const [isFollowing, setIsFollowing] = useState(false);
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [deviceHeading, setDeviceHeading] = useState(null);
  const tile = TILE_LAYERS[tileMode];

  // Optional device compass orientation on mobile phones during navigation
  useEffect(() => {
    if (!isFollowing || typeof window === "undefined") return;
    const handleOrientation = (e) => {
      if (typeof e.webkitCompassHeading === "number") {
        setDeviceHeading(e.webkitCompassHeading);
      } else if (e.absolute && typeof e.alpha === "number") {
        setDeviceHeading((360 - e.alpha) % 360);
      }
    };
    window.addEventListener("deviceorientation", handleOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [isFollowing]);

  const selfRider = riders.find(
    (r) => r.name === "You" || (currentUserId && r.id === currentUserId)
  );

  const selfLat = selfRider?.lat ?? ride.startLocation.coords.lat;
  const selfLng = selfRider?.lng ?? ride.startLocation.coords.lng;

  // Choose heading: live GPS heading -> mobile compass -> bearing toward destination
  const fallbackBearing = ride.destination?.coords
    ? computeBearing(
        selfLat,
        selfLng,
        ride.destination.coords.lat,
        ride.destination.coords.lng
      )
    : 0;

  const resolveSelfHeading = (riderHeading) => {
    if (typeof riderHeading === "number" && !Number.isNaN(riderHeading)) {
      return riderHeading;
    }
    if (typeof deviceHeading === "number" && !Number.isNaN(deviceHeading)) {
      return deviceHeading;
    }
    return fallbackBearing;
  };

  const handleToggleDirections = () => {
    if (isFollowing) {
      setIsFollowing(false);
    } else {
      setIsFollowing(true);
      setRecenterSignal((s) => s + 1);
    }
  };

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-50 w-screen h-[100dvh] bg-ground"
          : "w-full h-[52vh] lg:h-full plate rounded-xl overflow-hidden relative z-0"
      }
    >
      {/* Top-right Map Controls */}
      <div className="absolute top-3.5 right-3.5 z-[1000] flex items-center gap-2">
        <button
          type="button"
          onClick={() =>
            setTileMode((prev) => (prev === "street" ? "dark" : "street"))
          }
          title="Switch map style"
          className="px-3 py-2 rounded-lg bg-surface/95 border border-line-strong text-ink hover:text-signal text-xs font-semibold flex items-center gap-1.5 shadow-lg transition-colors"
        >
          <Layers className="h-4 w-4" />
          {tileMode === "street" ? "Dark Topo" : "Street"}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="p-2 rounded-lg bg-surface/95 border border-line-strong text-ink hover:text-signal shadow-lg transition-colors"
        >
          {isFullscreen ? (
            <Minimize className="h-4 w-4" />
          ) : (
            <Maximize className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Bottom-left Legend */}
      <div className="absolute bottom-3.5 left-3.5 z-[1000] flex items-center gap-4 px-3 py-1.5 rounded-lg bg-surface/95 border border-line-strong text-[11px] font-medium text-ink shadow-lg">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-signal" />
          You
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-topo" />
          Pack
        </span>
      </div>

      {/* Bottom-right Floating Start Directions Button (Google Maps style) */}
      <button
        type="button"
        onClick={handleToggleDirections}
        className={`absolute bottom-4 right-3.5 z-[1000] px-4 py-2.5 rounded-full font-bold text-xs shadow-xl flex items-center gap-2 transition-all active:scale-95 ${
          isFollowing
            ? "bg-topo hover:bg-teal-300 text-ground border border-teal-200/40"
            : "bg-signal hover:bg-signal-hover text-ground border border-orange-300/30"
        }`}
      >
        {isFollowing ? (
          <>
            <Compass className="h-4 w-4" />
            Following Direction
          </>
        ) : (
          <>
            <Navigation className="h-4 w-4 fill-current" />
            Start Directions
          </>
        )}
      </button>

      <MapContainer
        center={[
          ride.startLocation.coords.lat,
          ride.startLocation.coords.lng,
        ]}
        zoom={15}
        maxZoom={20}
        className="h-full w-full"
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
      >
        <MapResizeSync trigger={isFullscreen} />
        <FollowController
          isFollowing={isFollowing}
          selfLat={selfLat}
          selfLng={selfLng}
          recenterSignal={recenterSignal}
          onUserDrag={() => setIsFollowing(false)}
        />
        <ZoomControls />

        <TileLayer
          key={tileMode}
          url={tile.url}
          attribution={tile.attribution}
          keepBuffer={4}
          maxNativeZoom={19}
          maxZoom={20}
        />

        {/* Route Start (A) and Destination (B) markers */}
        {ride.startLocation?.coords && (
          <Marker
            position={[
              ride.startLocation.coords.lat,
              ride.startLocation.coords.lng,
            ]}
            icon={createEndpointIcon("A", "#2DD4BF")}
          >
            <Popup>
              <div className="text-xs font-semibold">
                Start: {ride.startLocation.name}
              </div>
            </Popup>
          </Marker>
        )}

        {ride.destination?.coords && (
          <Marker
            position={[
              ride.destination.coords.lat,
              ride.destination.coords.lng,
            ]}
            icon={createEndpointIcon("B", "#F05A28")}
          >
            <Popup>
              <div className="text-xs font-semibold">
                Destination: {ride.destination.name}
              </div>
            </Popup>
          </Marker>
        )}

        {riders.length > 0 ? (
          riders.map((rider) => {
            const isSelf =
              rider.name === "You" ||
              (currentUserId && rider.id === currentUserId);
            const heading = isSelf ? resolveSelfHeading(rider.heading) : 0;

            return (
              <Marker
                key={rider.id}
                position={[
                  rider.lat || ride.startLocation.coords.lat,
                  rider.lng || ride.startLocation.coords.lng,
                ]}
                icon={createRiderIcon(isSelf, heading, isSelf && isFollowing)}
              >
                <Popup>
                  <div className="text-sm font-semibold">
                    {rider.name}
                    {rider.speed && (
                      <span className="ml-2 font-mono text-xs text-topo">
                        {rider.speed}
                      </span>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })
        ) : (
          <Marker
            position={[
              ride.startLocation.coords.lat,
              ride.startLocation.coords.lng,
            ]}
            icon={createRiderIcon(true, fallbackBearing, isFollowing)}
          >
            <Popup>Waiting for GPS signal</Popup>
          </Marker>
        )}

        {routeGeoJSON && (
          <>
            {/* Outer soft edge casing for clear contrast on street & dark maps */}
            <GeoJSON
              data={routeGeoJSON}
              style={{
                color: "#0284C7",
                weight: 10,
                opacity: 0.32,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
            {/* Solid bright sky-blue road fill */}
            <GeoJSON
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
