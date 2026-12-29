"use client";

import { useContext, useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Navigation,
  Calendar,
  Clock,
  Users,
  Shield,
  Loader2,
  Route,
  AlertCircle,
  MapPin,
  ArrowLeftRight,
  Map as MapIcon,
  X,
} from "lucide-react";
import axios from "axios";
import { RideContext } from "@/context/RideContext";
import LocationInput from "@/components/LocationInput";
import { Skeleton } from "@/components/ui/Skeleton";

const RoutePickerMap = dynamic(() => import("@/components/RoutePickerMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-[min(52vh,420px)] w-full rounded-xl" />,
});

export default function CreateRideClient() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { createRide, isLoading } = useContext(RideContext);
  const router = useRouter();

  const [startLoc, setStartLoc] = useState(null);
  const [destLoc, setDestLoc] = useState(null);
  const [routeGeoJSON, setRouteGeoJSON] = useState(null);
  const [distance, setDistance] = useState(0);
  const [formError, setFormError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [isResolvingPin, setIsResolvingPin] = useState(false);
  const [activePin, setActivePin] = useState("start");
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  useEffect(() => {
    if (!isMapModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsMapModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMapModalOpen]);

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const reverseGeocode = useCallback(async (lat, lng) => {
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const display = res.data?.display_name;
      if (display) {
        return display.split(",").slice(0, 3).join(",");
      }
    } catch {
      // Fall back to formatted coordinates for remote areas or rate limits
    }
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }, []);

  const handleMapPick = useCallback(
    async (targetPin, lat, lng) => {
      setFormError("");
      setIsResolvingPin(true);

      const fallbackCoords = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      const provisional = {
        name: fallbackCoords,
        coords: { lat, lng },
      };

      if (targetPin === "start") {
        setStartLoc(provisional);
        if (!destLoc) setActivePin("dest");
      } else {
        setDestLoc(provisional);
      }

      const resolvedName = await reverseGeocode(lat, lng);
      const finalLoc = { name: resolvedName, coords: { lat, lng } };

      if (targetPin === "start") {
        setStartLoc(finalLoc);
      } else {
        setDestLoc(finalLoc);
      }
      setIsResolvingPin(false);
    },
    [destLoc, reverseGeocode]
  );

  const handleSwapLocations = () => {
    const prevStart = startLoc;
    const prevDest = destLoc;
    setStartLoc(prevDest);
    setDestLoc(prevStart);
  };

  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      setFormError("Your browser does not support GPS location.");
      return;
    }

    setIsLocating(true);
    setFormError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const addressName = await reverseGeocode(latitude, longitude);
        setStartLoc({
          name: addressName,
          coords: { lat: latitude, lng: longitude },
        });
        if (!destLoc) setActivePin("dest");
        setIsLocating(false);
      },
      () => {
        setFormError(
          "Location access denied. Please allow GPS permissions in your browser."
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    const calculateRoute = async () => {
      if (startLoc && destLoc) {
        try {
          const url = `https://router.project-osrm.org/route/v1/driving/${startLoc.coords.lng},${startLoc.coords.lat};${destLoc.coords.lng},${destLoc.coords.lat}?overview=full&geometries=geojson`;
          const res = await axios.get(url);

          if (res.data.routes && res.data.routes.length > 0) {
            const route = res.data.routes[0];
            setDistance(Number((route.distance / 1000).toFixed(1)));
            setRouteGeoJSON(route.geometry);
          }
        } catch (err) {
          console.error("Failed to calculate route with OSRM:", err);
        }
      } else {
        setDistance(0);
        setRouteGeoJSON(null);
      }
    };

    calculateRoute();
  }, [startLoc, destLoc]);

  const onSubmit = async (data) => {
    if (!startLoc || !destLoc) {
      setFormError(
        "Please select a Starting Location and Destination by searching or clicking on the map."
      );
      return;
    }
    setFormError("");

    const payload = {
      ...data,
      startLocation: startLoc,
      destination: destLoc,
      distance,
      duration: Number((distance / 60).toFixed(1)),
    };

    try {
      const newRide = await createRide(payload);
      router.push(`/tracking/${newRide.roomCode}`);
    } catch (err) {
      setFormError(err.message || "Failed to create ride. Please try again.");
    }
  };

  return (
    <>
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="plate rounded-xl p-6 sm:p-8 space-y-8"
    >
      {formError && (
        <div
          role="alert"
          className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-lg flex items-start gap-2.5 text-sm"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{formError}</p>
        </div>
      )}

      <div className="space-y-5">
        <h2 className="font-display font-bold uppercase text-2xl text-ink border-b border-line pb-2.5">
          Route Details
        </h2>

        <div>
          <label
            htmlFor="ride-name"
            className="block text-sm font-medium text-ink-muted mb-1.5"
          >
            Ride Name
          </label>
          <input
            id="ride-name"
            type="text"
            {...register("name", { required: "Ride name is required" })}
            placeholder="Morning Ridge Loop"
            className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-danger">{errors.name.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink-muted inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-topo" />
                Starting Location (A)
              </span>
              <button
                type="button"
                onClick={fetchCurrentLocation}
                disabled={isLocating}
                className="text-xs font-semibold text-topo hover:text-ink flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                {isLocating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Navigation className="h-3.5 w-3.5" />
                )}
                Use Current GPS
              </button>
            </div>
            <LocationInput
              placeholder="Search or click Start on the map"
              onLocationSelect={(loc) => {
                setStartLoc(loc);
                if (!destLoc) setActivePin("dest");
              }}
              externalValue={startLoc ? startLoc.name : ""}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink-muted inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-signal" />
                Destination (B)
              </span>
              {(startLoc || destLoc) && (
                <button
                  type="button"
                  onClick={handleSwapLocations}
                  className="text-xs font-semibold text-ink-muted hover:text-ink flex items-center gap-1 transition-colors"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  Swap
                </button>
              )}
            </div>
            <LocationInput
              placeholder="Search or click Destination on the map"
              onLocationSelect={setDestLoc}
              externalValue={destLoc ? destLoc.name : ""}
            />
          </div>
        </div>

        {/* Trigger for Map Picker Modal (keeps form compact with no scrollbar) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActivePin("start");
                setIsMapModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ground hover:bg-surface-raised border border-line-strong hover:border-topo text-ink text-xs font-semibold transition-colors"
            >
              <MapIcon className="h-4 w-4 text-topo" />
              Select Start on Map
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePin("dest");
                setIsMapModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ground hover:bg-surface-raised border border-line-strong hover:border-signal text-ink text-xs font-semibold transition-colors"
            >
              <MapPin className="h-4 w-4 text-signal" />
              Select Destination on Map
            </button>
          </div>
          {distance > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-topo/10 border border-topo/30 text-topo font-mono text-xs font-bold tabular-nums">
              <Route className="h-3.5 w-3.5" />
              {distance} km
            </span>
          )}
        </div>
      </div>

      <div className="space-y-5">
        <h2 className="font-display font-bold uppercase text-2xl text-ink border-b border-line pb-2.5">
          Schedule & Access
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="ride-date"
              className="block text-sm font-medium text-ink-muted mb-1.5"
            >
              Date
            </label>
            <div className="relative group">
              <Calendar className="h-4 w-4 text-ink-muted group-focus-within:text-signal absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ride-date"
                type="date"
                min={minDate}
                {...register("date", {
                  required: "Date is required",
                  validate: (value) =>
                    value >= minDate ||
                    "You cannot schedule a ride in the past. Select today or later.",
                })}
                className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm [color-scheme:dark] transition-colors"
              />
            </div>
            {errors.date && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.date.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ride-time"
              className="block text-sm font-medium text-ink-muted mb-1.5"
            >
              Start Time
            </label>
            <div className="relative group">
              <Clock className="h-4 w-4 text-ink-muted group-focus-within:text-signal absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ride-time"
                type="time"
                {...register("time", { required: "Time is required" })}
                className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm [color-scheme:dark] transition-colors"
              />
            </div>
            {errors.time && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.time.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ride-max-riders"
              className="block text-sm font-medium text-ink-muted mb-1.5"
            >
              Maximum Riders
            </label>
            <div className="relative group">
              <Users className="h-4 w-4 text-ink-muted group-focus-within:text-signal absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ride-max-riders"
                type="number"
                defaultValue={15}
                {...register("maxRiders", {
                  min: {
                    value: 2,
                    message: "A ride needs at least 2 people",
                  },
                  max: {
                    value: 15,
                    message: "Maximum limit is 15 riders per room",
                  },
                })}
                className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm font-mono tabular-nums transition-colors"
              />
            </div>
            {errors.maxRiders && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.maxRiders.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ride-visibility"
              className="block text-sm font-medium text-ink-muted mb-1.5"
            >
              Visibility
            </label>
            <div className="relative group">
              <Shield className="h-4 w-4 text-ink-muted group-focus-within:text-signal absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="ride-visibility"
                {...register("visibility")}
                className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm appearance-none transition-colors"
              >
                <option value="private">Private (Invite Code Only)</option>
                <option value="public">Public (Visible on Hub)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-5 border-t border-line flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="px-5 py-2.5 rounded-lg bg-ground hover:bg-surface-raised border border-line-strong text-ink text-sm font-semibold transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-7 py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Launch Ride Room"
          )}
        </button>
      </div>
    </form>

      {/* Rendered via Portal to document.body so parent backdrop-filter never traps fixed positioning */}
      {isMapModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pick route on map"
            className="fixed inset-0 z-[9990] h-[100dvh] w-screen flex items-center justify-center p-3 sm:p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
          >
            <div
              className="absolute inset-0 bg-black/75 backdrop-blur-xs"
              onClick={() => setIsMapModalOpen(false)}
            />
            <div className="relative z-10 w-full max-w-4xl max-h-[calc(100dvh-2rem)] plate-raised rounded-xl p-3.5 sm:p-5 flex flex-col gap-3 overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-2 shrink-0">
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-ground border border-line">
                  <button
                    type="button"
                    onClick={() => setActivePin("start")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      activePin === "start"
                        ? "bg-topo text-ground font-bold"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Start (A)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePin("dest")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      activePin === "dest"
                        ? "bg-signal text-ground font-bold"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Dest (B)
                  </button>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {(startLoc || destLoc) && (
                    <button
                      type="button"
                      onClick={handleSwapLocations}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-ground border border-line-strong text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Swap</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsMapModalOpen(false)}
                    aria-label="Close map picker"
                    className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-ground transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Map Body */}
              <RoutePickerMap
                startLoc={startLoc}
                destLoc={destLoc}
                routeGeoJSON={routeGeoJSON}
                activePin={activePin}
                onPickLocation={handleMapPick}
                className="h-[min(56dvh,460px)] min-h-[260px]"
              />

              {/* Compact Footer Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-line shrink-0">
                <div className="min-w-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-ink truncate max-w-full sm:max-w-[230px]">
                    <span className="h-2 w-2 rounded-full bg-topo shrink-0" />
                    {startLoc ? startLoc.name : "Start not set"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink truncate max-w-full sm:max-w-[230px]">
                    <span className="h-2 w-2 rounded-full bg-signal shrink-0" />
                    {destLoc ? destLoc.name : "Destination not set"}
                  </span>
                  {isResolvingPin && (
                    <span className="inline-flex items-center gap-1 text-topo">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Resolving
                    </span>
                  )}
                  {!isResolvingPin && distance > 0 && (
                    <span className="font-mono font-bold text-topo tabular-nums">
                      {distance} km
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsMapModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-xs transition-colors shrink-0"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
