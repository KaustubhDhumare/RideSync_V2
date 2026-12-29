"use client";

import { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Users,
  MapPin,
  Navigation,
  PhoneOff,
  Clock,
  CheckCircle,
  Trash2,
  Loader2,
  Edit,
  X,
  Activity,
  Copy,
} from "lucide-react";
import { useSocket } from "@/context/SocketContext";
import { AuthContext } from "@/context/AuthContext";
import { rideApi } from "@/api/rideApi";
import { BASE_URL } from "@/constants/constants";
import { RideRoomSkeleton, Skeleton } from "@/components/ui/Skeleton";
import HoldButton from "@/components/ui/HoldButton";
import VisibilityToggle from "@/components/ui/VisibilityToggle";
import RiderCountStepper from "@/components/ui/RiderCountStepper";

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

const haversineMeters = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const RideMap = dynamic(() => import("@/components/RideMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[52vh] lg:h-full plate rounded-xl p-4">
      <Skeleton className="w-full h-full rounded-lg" />
    </div>
  ),
});

export default function RideRoomClient({ roomCode }) {
  const router = useRouter();
  const { socket } = useSocket();
  const { user } = useContext(AuthContext);

  const [ride, setRide] = useState(null);
  const [routeGeoJSON, setRouteGeoJSON] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const [suggestions, setSuggestions] = useState({ start: [], dest: [] });
  const searchTimeout = useRef(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    startLocation: "",
    startCoords: null,
    destination: "",
    destCoords: null,
    date: "",
    time: "",
    visibility: "private",
    maxRiders: 10,
  });

  const [riders, setRiders] = useState([]);

  useEffect(() => {
    if (!roomCode) return;
    const fetchRoomData = async () => {
      try {
        const data = await rideApi.getRideById(roomCode);
        setRide(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to locate this room.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoomData();
  }, [roomCode]);

  useEffect(() => {
    const fetchRouteLine = async () => {
      if (ride?.startLocation?.coords && ride?.destination?.coords) {
        try {
          const url = `https://router.project-osrm.org/route/v1/driving/${ride.startLocation.coords.lng},${ride.startLocation.coords.lat};${ride.destination.coords.lng},${ride.destination.coords.lat}?overview=full&geometries=geojson`;
          const res = await axios.get(url);
          if (res.data.routes && res.data.routes.length > 0) {
            setRouteGeoJSON(res.data.routes[0].geometry);
          }
        } catch (err) {
          console.error("Failed to fetch route line:", err);
        }
      }
    };
    if (ride) fetchRouteLine();
  }, [ride]);

  useEffect(() => {
    if (!socket || !ride || !user || !roomCode) return;

    socket.emit("joinRoom", roomCode);
    const myId = (user._id || user.id).toString();

    const handleRideCompleted = (completedRoomCode) => {
      if (!completedRoomCode || completedRoomCode === roomCode) {
        toast.success("Ride completed. Redirecting to History.");
        setTimeout(() => {
          router.push("/history");
        }, 1500);
      }
    };

    const handleLocationUpdate = (data) => {
      setRiders((prev) => {
        if (!data.userId) return prev;
        const exists = prev.find((r) => r.id === data.userId);
        if (exists) {
          return prev.map((r) =>
            r.id === data.userId
              ? {
                  ...r,
                  lat: data.lat,
                  lng: data.lng,
                  speed: data.speed,
                  heading:
                    typeof data.heading === "number" ? data.heading : r.heading,
                }
              : r
          );
        }
        return [
          ...prev,
          {
            id: data.userId,
            name: data.name,
            lat: data.lat,
            lng: data.lng,
            speed: data.speed,
            heading: typeof data.heading === "number" ? data.heading : null,
          },
        ];
      });
    };

    socket.on("rideCompleted", handleRideCompleted);
    socket.on("locationUpdate", handleLocationUpdate);

    let currentLat = ride.startLocation?.coords?.lat || 19.2183;
    let currentLng = ride.startLocation?.coords?.lng || 72.9781;
    let currentSpeed = "0 km/h";
    let currentHeading =
      ride.destination?.coords != null
        ? computeBearing(
            currentLat,
            currentLng,
            ride.destination.coords.lat,
            ride.destination.coords.lng
          )
        : 0;
    let lastFixLat = currentLat;
    let lastFixLng = currentLng;

    const watchId = navigator.geolocation?.watchPosition(
      (position) => {
        const nextLat = position.coords.latitude;
        const nextLng = position.coords.longitude;
        currentSpeed = position.coords.speed
          ? `${Math.round(position.coords.speed * 3.6)} km/h`
          : "0 km/h";

        if (
          typeof position.coords.heading === "number" &&
          !Number.isNaN(position.coords.heading)
        ) {
          currentHeading = position.coords.heading;
        } else if (
          haversineMeters(lastFixLat, lastFixLng, nextLat, nextLng) >= 3
        ) {
          currentHeading = computeBearing(
            lastFixLat,
            lastFixLng,
            nextLat,
            nextLng
          );
        }

        lastFixLat = nextLat;
        lastFixLng = nextLng;
        currentLat = nextLat;
        currentLng = nextLng;

        // Immediately reflect live GPS position & heading on local map
        setRiders((prev) => {
          const exists = prev.find((r) => r.id === myId);
          if (exists) {
            return prev.map((r) =>
              r.id === myId
                ? {
                    ...r,
                    lat: currentLat,
                    lng: currentLng,
                    speed: currentSpeed,
                    heading: currentHeading,
                  }
                : r
            );
          }
          return [
            ...prev,
            {
              id: myId,
              name: "You",
              lat: currentLat,
              lng: currentLng,
              speed: currentSpeed,
              heading: currentHeading,
            },
          ];
        });
      },
      (err) => console.error("GPS Error:", err.message),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    const heartbeatInterval = setInterval(() => {
      const payload = {
        roomCode,
        userId: myId,
        name: user.name,
        lat: currentLat,
        lng: currentLng,
        speed: currentSpeed,
        heading: currentHeading,
      };

      socket.emit("locationUpdate", payload);

      setRiders((prev) => {
        const exists = prev.find((r) => r.id === myId);
        if (exists) {
          return prev.map((r) =>
            r.id === myId
              ? {
                  ...r,
                  lat: currentLat,
                  lng: currentLng,
                  speed: currentSpeed,
                  heading: currentHeading,
                }
              : r
          );
        }
        return [
          ...prev,
          {
            id: myId,
            name: "You",
            lat: currentLat,
            lng: currentLng,
            speed: currentSpeed,
            heading: currentHeading,
          },
        ];
      });
    }, 3000);

    return () => {
      if (watchId !== undefined && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
      clearInterval(heartbeatInterval);
      socket.emit("leaveRoom", roomCode);
      socket.off("locationUpdate", handleLocationUpdate);
      socket.off("rideCompleted", handleRideCompleted);
    };
  }, [socket, roomCode, ride, user, router]);

  const myId = (user?._id || user?.id)?.toString();
  const isCreator = Boolean(
    ride && user && (ride.creator?._id || ride.creator).toString() === myId
  );

  const handleLeaveRide = async () => {
    try {
      if (!isCreator) {
        await rideApi.leaveRide(roomCode);
      }
      socket?.emit("leaveRoom", roomCode);
      router.push("/dashboard");
    } catch (err) {
      console.error("Failed to leave ride:", err);
      router.push("/dashboard");
    }
  };

  useEffect(() => {
    if (!roomCode) return;
    const handleTabClose = () => {
      if (!isCreator) {
        const token = localStorage.getItem("token");
        if (token) {
          const cleanToken = token.replace(/"/g, "");
          fetch(`${BASE_URL}/api/rides/${roomCode}/leave`, {
            method: "POST",
            headers: { Authorization: `Bearer ${cleanToken}` },
            keepalive: true,
          }).catch((err) => console.error("Auto-leave failed", err));
        }
      }
    };

    window.addEventListener("beforeunload", handleTabClose);
    return () => window.removeEventListener("beforeunload", handleTabClose);
  }, [roomCode, isCreator]);

  const executeStatusUpdate = async (newStatus) => {
    setIsUpdating(true);
    try {
      const updatedRide = await rideApi.updateRide(ride._id, {
        status: newStatus,
      });
      setRide(updatedRide);

      if (newStatus === "active") {
        toast.success("Ride started.");
      } else if (newStatus === "completed") {
        socket?.emit("rideCompleted", roomCode);
        router.push("/history");
      }
    } catch {
      toast.error("Failed to update status.");
    } finally {
      setIsUpdating(false);
    }
  };

  const openEditModal = () => {
    setEditForm({
      name: ride.name,
      startLocation: ride.startLocation.name,
      startCoords: ride.startLocation.coords,
      destination: ride.destination.name,
      destCoords: ride.destination.coords,
      date: ride.date,
      time: ride.time,
      visibility: ride.visibility || "private",
      maxRiders: ride.maxRiders || 10,
    });
    setSuggestions({ start: [], dest: [] });
    setShowEditModal(true);
  };

  const handleLocationSearch = (type, query) => {
    const fieldName = type === "start" ? "startLocation" : "destination";
    setEditForm((prev) => ({ ...prev, [fieldName]: query }));

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (query.length < 3) {
      setSuggestions((prev) => ({ ...prev, [type]: [] }));
      return;
    }

    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            query
          )}&limit=5`
        );
        setSuggestions((prev) => ({ ...prev, [type]: res.data }));
      } catch (err) {
        console.error("Autocomplete error", err);
      }
    }, 450);
  };

  const handleSelectLocation = (type, place) => {
    const fieldName = type === "start" ? "startLocation" : "destination";
    const coordName = type === "start" ? "startCoords" : "destCoords";

    setEditForm((prev) => ({
      ...prev,
      [fieldName]: place.display_name,
      [coordName]: { lat: parseFloat(place.lat), lng: parseFloat(place.lon) },
    }));
    setSuggestions((prev) => ({ ...prev, [type]: [] }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      let updatedStart = ride.startLocation;
      let updatedDest = ride.destination;
      let locationChanged = false;

      if (editForm.startLocation !== ride.startLocation.name) {
        locationChanged = true;
        if (
          !editForm.startCoords ||
          editForm.startCoords.lat === ride.startLocation.coords.lat
        ) {
          const startRes = await axios.get(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
              editForm.startLocation
            )}`
          );
          if (startRes.data && startRes.data.length > 0) {
            updatedStart = {
              name: editForm.startLocation,
              coords: {
                lat: parseFloat(startRes.data[0].lat),
                lng: parseFloat(startRes.data[0].lon),
              },
            };
          } else {
            toast.error(
              `Could not find coordinates for: ${editForm.startLocation}`
            );
            setIsUpdating(false);
            return;
          }
        } else {
          updatedStart = {
            name: editForm.startLocation,
            coords: editForm.startCoords,
          };
        }
      }

      if (editForm.destination !== ride.destination.name) {
        locationChanged = true;
        if (
          !editForm.destCoords ||
          editForm.destCoords.lat === ride.destination.coords.lat
        ) {
          const destRes = await axios.get(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
              editForm.destination
            )}`
          );
          if (destRes.data && destRes.data.length > 0) {
            updatedDest = {
              name: editForm.destination,
              coords: {
                lat: parseFloat(destRes.data[0].lat),
                lng: parseFloat(destRes.data[0].lon),
              },
            };
          } else {
            toast.error(
              `Could not find coordinates for: ${editForm.destination}`
            );
            setIsUpdating(false);
            return;
          }
        } else {
          updatedDest = {
            name: editForm.destination,
            coords: editForm.destCoords,
          };
        }
      }

      let newDistance = ride.distance;
      if (locationChanged) {
        try {
          const routeRes = await axios.get(
            `https://router.project-osrm.org/route/v1/driving/${updatedStart.coords.lng},${updatedStart.coords.lat};${updatedDest.coords.lng},${updatedDest.coords.lat}?overview=false`
          );
          if (routeRes.data && routeRes.data.routes.length > 0) {
            newDistance = (routeRes.data.routes[0].distance / 1000).toFixed(1);
          }
        } catch {
          console.warn("Could not fetch new driving distance, keeping old one.");
        }
      }

      const safeData = {
        name: editForm.name,
        date: editForm.date,
        time: editForm.time,
        visibility: editForm.visibility,
        maxRiders: Number(editForm.maxRiders),
        startLocation: updatedStart,
        destination: updatedDest,
        distance: newDistance,
      };

      const updatedRide = await rideApi.updateRide(ride._id, safeData);
      setRide(updatedRide);
      setShowEditModal(false);
      toast.success("Ride details updated.");
    } catch {
      toast.error("Failed to update ride details.");
    } finally {
      setIsUpdating(false);
    }
  };

  const executeDelete = async () => {
    setIsUpdating(true);
    try {
      await rideApi.deleteRide(ride._id);
      toast.success("Ride room deleted.");
      router.push("/dashboard");
    } catch {
      toast.error("Failed to delete ride.");
      setIsUpdating(false);
    }
  };

  const handleCopyCode = () => {
    if (!roomCode) return;
    navigator.clipboard.writeText(roomCode.toUpperCase());
    toast.success("Room code copied to clipboard!");
  };

  if (isLoading) return <RideRoomSkeleton />;

  if (error || !ride) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <p className="text-danger font-semibold">
          {error || "Room not found."}
        </p>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="px-5 py-2.5 rounded-lg bg-surface border border-line-strong text-sm font-semibold text-ink hover:border-signal transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-5 lg:h-[calc(100vh-4rem)]">
      {/* Left Control Column */}
      <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-4 lg:h-full">
        <div className="plate rounded-xl p-5 space-y-4 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display font-extrabold uppercase text-2xl text-ink leading-tight truncate">
                {ride.name}
              </h1>
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    ride.status === "active"
                      ? "bg-topo/15 text-topo border-topo/30"
                      : ride.status === "completed"
                        ? "bg-ground text-ink-muted border-line"
                        : "bg-caution/15 text-caution border-caution/30"
                  }`}
                >
                  {ride.status}
                </span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-ground border border-line text-ink-muted">
                  {ride.visibility}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              title="Copy room code"
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ground hover:bg-surface-raised border border-line-strong hover:border-signal font-mono text-xs font-bold text-ink transition-colors"
            >
              {roomCode.toUpperCase()}
              <Copy className="h-3.5 w-3.5 text-signal" />
            </button>
          </div>

          <div className="space-y-3 pt-3 border-t border-line text-xs">
            {/* Vertical Start -> Destination Route Timeline */}
            <div className="flex items-stretch gap-2.5 min-w-0">
              <div
                aria-hidden="true"
                className="flex flex-col items-center py-1 shrink-0"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-topo ring-2 ring-topo/20" />
                <span className="w-px flex-1 bg-line-strong my-1 min-h-[14px]" />
                <span className="h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-signal/20" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-topo">
                    Start (A)
                  </p>
                  <p
                    className="font-medium text-ink truncate"
                    title={ride.startLocation.name}
                  >
                    {ride.startLocation.name}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-signal">
                    Destination (B)
                  </p>
                  <p
                    className="font-medium text-ink truncate"
                    title={ride.destination.name}
                  >
                    {ride.destination.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-line">
              <div className="flex items-center gap-2 text-ink-muted">
                <Clock className="h-3.5 w-3.5 text-topo shrink-0" />
                <span className="font-mono font-medium text-ink tabular-nums">
                  {ride.date} {ride.time}
                </span>
              </div>
              <span className="font-mono font-bold text-topo tabular-nums">
                {ride.distance} km
              </span>
            </div>
          </div>
        </div>

        {isCreator && (
          <div className="plate rounded-xl p-3.5 shrink-0">
            <div className="flex gap-2">
              {ride.status !== "completed" && (
                <button
                  type="button"
                  onClick={openEditModal}
                  className="flex-1 py-2 px-3 rounded-lg bg-ground hover:bg-surface-raised border border-line-strong text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}

              {ride.status === "upcoming" && (
                <HoldButton
                  onHoldComplete={() => executeStatusUpdate("active")}
                  durationMs={1200}
                  disabled={isUpdating}
                  title="Hold to start ride"
                  ariaLabel="Hold to start ride"
                  fillClassName="bg-black/20"
                  holdingLabel="Starting..."
                  className="flex-1 py-2 px-3 rounded-lg bg-caution text-ground text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Activity className="h-3.5 w-3.5" />
                  Hold Start
                </HoldButton>
              )}

              {ride.status === "active" && (
                <HoldButton
                  onHoldComplete={() => executeStatusUpdate("completed")}
                  durationMs={1400}
                  disabled={isUpdating}
                  title="Hold to complete ride"
                  ariaLabel="Hold to complete ride"
                  fillClassName="bg-black/20"
                  holdingLabel="Finishing..."
                  className="flex-1 py-2 px-3 rounded-lg bg-topo text-ground text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                  Hold Done
                </HoldButton>
              )}

              {ride.status !== "completed" && (
                <HoldButton
                  onHoldComplete={executeDelete}
                  durationMs={1600}
                  disabled={isUpdating}
                  title="Hold to permanently delete room"
                  ariaLabel="Hold to delete ride room"
                  fillClassName="bg-danger/45"
                  holdingLabel="Deleting..."
                  className="flex-1 py-2 px-3 rounded-lg bg-danger/10 border border-danger/35 text-danger text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hold Del
                </HoldButton>
              )}
            </div>
            {ride.status === "completed" && (
              <p className="text-xs text-ink-muted text-center py-1">
                This ride is completed and archived.
              </p>
            )}
          </div>
        )}

        <div className="flex-1 min-h-[160px] plate rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3.5 shrink-0">
            <h2 className="font-display font-bold uppercase text-lg text-ink flex items-center gap-2">
              <Users className="h-4 w-4 text-topo" />
              Active Riders
            </h2>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {riders.length}/{ride.maxRiders || 10}
            </span>
          </div>

          <div className="space-y-2 overflow-y-auto pr-1 flex-1">
            {riders.length === 0 ? (
              <p className="text-xs text-ink-muted text-center py-6">
                Waiting for GPS signal from riders
              </p>
            ) : (
              riders.map((rider) => {
                const isSelf =
                  rider.name === "You" || (myId && rider.id === myId);
                return (
                  <div
                    key={rider.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-ground border border-line"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold uppercase shrink-0 ${
                          isSelf
                            ? "bg-signal/15 text-signal border border-signal/40"
                            : "bg-topo/15 text-topo border border-topo/40"
                        }`}
                      >
                        {rider.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">
                          {rider.name}
                        </p>
                        <p className="text-[11px] font-mono text-ink-muted flex items-center gap-1 tabular-nums">
                          <Navigation className="h-3 w-3 text-topo" />
                          {rider.speed}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {!isCreator ? (
          <button
            type="button"
            onClick={handleLeaveRide}
            className="shrink-0 w-full py-2.5 rounded-lg bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <PhoneOff className="h-4 w-4" />
            Leave Ride Room
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              socket?.emit("leaveRoom", roomCode);
              router.push("/dashboard");
            }}
            className="shrink-0 w-full py-2.5 rounded-lg bg-surface hover:bg-surface-raised border border-line-strong text-ink-muted hover:text-ink font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <X className="h-4 w-4" />
            Return to Dashboard (Keep Live)
          </button>
        )}
      </div>

      {/* Right Map Area */}
      <div className="flex-1 min-w-0 lg:h-full">
        <RideMap
          ride={ride}
          riders={riders}
          currentUserId={myId}
          routeGeoJSON={routeGeoJSON}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
        />
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75"
            onClick={() => setShowEditModal(false)}
          />
          <div className="relative z-10 w-full max-w-2xl plate-raised rounded-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-line">
              <h2 className="font-display font-bold uppercase text-2xl text-ink">
                Edit Ride Details
              </h2>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-ground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  Ride Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink text-sm focus:border-signal outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Start Location
                  </label>
                  <input
                    type="text"
                    value={editForm.startLocation}
                    onChange={(e) =>
                      handleLocationSearch("start", e.target.value)
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink text-sm focus:border-signal outline-none"
                    required
                  />
                  {suggestions.start.length > 0 && (
                    <ul className="absolute z-50 w-full mt-1 bg-surface-raised border border-line-strong rounded-lg shadow-2xl max-h-48 overflow-y-auto divide-y divide-line">
                      {suggestions.start.map((place) => (
                        <li key={place.place_id}>
                          <button
                            type="button"
                            onClick={() => handleSelectLocation("start", place)}
                            className="w-full text-left px-3 py-2 text-xs text-ink hover:bg-signal/15 truncate"
                          >
                            {place.display_name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Destination
                  </label>
                  <input
                    type="text"
                    value={editForm.destination}
                    onChange={(e) =>
                      handleLocationSearch("dest", e.target.value)
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink text-sm focus:border-signal outline-none"
                    required
                  />
                  {suggestions.dest.length > 0 && (
                    <ul className="absolute z-50 w-full mt-1 bg-surface-raised border border-line-strong rounded-lg shadow-2xl max-h-48 overflow-y-auto divide-y divide-line">
                      {suggestions.dest.map((place) => (
                        <li key={place.place_id}>
                          <button
                            type="button"
                            onClick={() => handleSelectLocation("dest", place)}
                            className="w-full text-left px-3 py-2 text-xs text-ink hover:bg-signal/15 truncate"
                          >
                            {place.display_name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={(e) =>
                      setEditForm({ ...editForm, date: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink text-sm [color-scheme:dark] focus:border-signal outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Time
                  </label>
                  <input
                    type="time"
                    value={editForm.time}
                    onChange={(e) =>
                      setEditForm({ ...editForm, time: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink text-sm [color-scheme:dark] focus:border-signal outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-medium text-ink-muted mb-1.5">
                    Visibility
                  </span>
                  <VisibilityToggle
                    compact
                    value={editForm.visibility}
                    onChange={(next) =>
                      setEditForm({ ...editForm, visibility: next })
                    }
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-ink-muted">
                      Max Riders
                    </span>
                    <span className="text-[11px] font-mono text-ink-muted">
                      2–15
                    </span>
                  </div>
                  <RiderCountStepper
                    compact
                    value={editForm.maxRiders}
                    min={2}
                    max={15}
                    onChange={(next) =>
                      setEditForm({ ...editForm, maxRiders: next })
                    }
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full mt-2 py-3 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isUpdating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
