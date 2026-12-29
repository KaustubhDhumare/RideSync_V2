"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Map as MapIcon,
  Search,
  Route,
  MapPin,
  Users,
  Activity,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { RideContext } from "@/context/RideContext";
import { rideApi } from "@/api/rideApi";
import { RideListSkeleton } from "@/components/ui/Skeleton";

export default function LiveTrackingClient() {
  const { user } = useContext(AuthContext);
  const { rides, hasLoadedRides, fetchRides, isLoading } =
    useContext(RideContext);
  const router = useRouter();

  const [joiningRoom, setJoiningRoom] = useState(null);
  const [roomCode, setRoomCode] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [maxDistance, setMaxDistance] = useState(500);
  const [currentPage, setCurrentPage] = useState(1);
  const ridesPerPage = 10;

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchLocation, maxDistance]);

  const publicRides = rides.filter(
    (ride) => ride.visibility === "public" && ride.status === "active"
  );

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) return;

    setJoiningRoom("manual");
    try {
      await rideApi.joinRide(roomCode.trim().toUpperCase());
      router.push(`/tracking/${roomCode.trim().toUpperCase()}`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to join room. Check the code."
      );
      setJoiningRoom(null);
    }
  };

  const handleRideClick = async (ride) => {
    const currentUserId = user?._id || user?.id;
    const rideCreatorId = ride.creator?._id || ride.creator;

    const isCreator =
      rideCreatorId &&
      currentUserId &&
      rideCreatorId.toString() === currentUserId.toString();
    const isParticipant = ride.participants?.some((p) => {
      const pId = p?._id || p;
      return pId && currentUserId && pId.toString() === currentUserId.toString();
    });

    if (isCreator || isParticipant) {
      router.push(`/tracking/${ride.roomCode}`);
      return;
    }

    setJoiningRoom(ride.roomCode);
    try {
      await rideApi.joinRide(ride.roomCode);
      router.push(`/tracking/${ride.roomCode}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to join ride.");
      setJoiningRoom(null);
    }
  };

  const filteredRides = publicRides.filter((ride) => {
    const locationMatch =
      !searchLocation ||
      ride.startLocation?.name
        ?.toLowerCase()
        .includes(searchLocation.toLowerCase()) ||
      ride.destination?.name
        ?.toLowerCase()
        .includes(searchLocation.toLowerCase());

    const rideDistance = Number(ride.distance) || 0;
    const distanceMatch = maxDistance >= 500 ? true : rideDistance <= maxDistance;

    return locationMatch && distanceMatch;
  });

  const indexOfLastRide = currentPage * ridesPerPage;
  const indexOfFirstRide = indexOfLastRide - ridesPerPage;
  const currentRides = filteredRides.slice(indexOfFirstRide, indexOfLastRide);
  const totalPages = Math.ceil(filteredRides.length / ridesPerPage);
  const showInitialSkeleton = isLoading && !hasLoadedRides;

  return (
    <div className="space-y-6">
      {/* Private Room Code Entry */}
      <div className="plate rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-ground border border-line-strong flex items-center justify-center shrink-0">
            <MapIcon className="h-5 w-5 text-signal" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Have a Room Code?</h2>
            <p className="text-xs text-ink-muted">
              Enter your invite code to join directly.
            </p>
          </div>
        </div>

        <form onSubmit={handleJoinByCode} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="e.g. X7K9P2"
            aria-label="Private room code"
            className="flex-1 md:w-60 px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none uppercase font-mono text-sm transition-colors"
          />
          <button
            type="submit"
            disabled={!roomCode.trim() || joiningRoom === "manual"}
            className="px-5 py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
          >
            {joiningRoom === "manual" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Join"
            )}
          </button>
        </form>
      </div>

      {/* Filter Bar */}
      <div className="plate rounded-xl p-4 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
        <div className="relative flex-1 lg:max-w-sm group">
          <Search className="h-4 w-4 text-ink-muted group-focus-within:text-signal absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
          <input
            type="text"
            placeholder="Filter by start or destination"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
          />
        </div>

        <div className="flex-1 flex items-center gap-4 bg-ground border border-line px-4 py-2.5 rounded-lg">
          <Route className="h-4 w-4 text-topo shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-medium text-ink-muted">
                Max Distance
              </span>
              <span className="text-xs font-mono font-semibold text-topo tabular-nums">
                {maxDistance >= 500 ? "Any" : `${maxDistance} km`}
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full accent-[#F05A28] h-1.5 bg-surface-raised rounded-lg appearance-none"
            />
          </div>
        </div>
      </div>

      {/* Rides Ledger */}
      <div className="plate rounded-xl overflow-hidden">
        {showInitialSkeleton ? (
          <RideListSkeleton rows={5} />
        ) : currentRides.length === 0 ? (
          <div className="text-center py-16 px-6">
            <MapPin className="h-10 w-10 text-ink-muted mx-auto mb-3 opacity-50" />
            <h2 className="text-base font-bold text-ink mb-1">
              No active public rides
            </h2>
            <p className="text-sm text-ink-muted">
              Adjust your filters or create a new room to start tracking.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {currentRides.map((ride) => {
              const currentUserId = user?._id || user?.id;
              const rideCreatorId = ride.creator?._id || ride.creator;

              const isCreator =
                rideCreatorId &&
                currentUserId &&
                rideCreatorId.toString() === currentUserId.toString();
              const isParticipant = ride.participants?.some((p) => {
                const pId = p?._id || p;
                return (
                  pId &&
                  currentUserId &&
                  pId.toString() === currentUserId.toString()
                );
              });

              const hasAccess = isCreator || isParticipant;
              const limit = ride.maxRiders || 10;
              const isFull = ride.participants?.length >= limit;

              return (
                <div
                  key={ride._id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-raised/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <h3 className="font-bold text-ink truncate">
                        {ride.name}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-topo/15 text-topo border border-topo/30 shrink-0">
                        Live
                      </span>
                    </div>

                    {/* Clear vertical Start -> Destination route timeline */}
                    <div className="flex items-stretch gap-2.5 min-w-0">
                      <div
                        aria-hidden="true"
                        className="flex flex-col items-center py-1 shrink-0"
                      >
                        <span className="h-2.5 w-2.5 rounded-full bg-topo ring-2 ring-topo/20" />
                        <span className="w-px flex-1 bg-line-strong my-1 min-h-[12px]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-signal/20" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5 text-xs sm:text-sm">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-topo shrink-0 w-9">
                            Start
                          </span>
                          <span
                            className="text-ink truncate"
                            title={ride.startLocation?.name || ride.startLocation}
                          >
                            {ride.startLocation?.name || ride.startLocation}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-signal shrink-0 w-9">
                            Dest
                          </span>
                          <span
                            className="text-ink-muted truncate"
                            title={ride.destination?.name || ride.destination}
                          >
                            {ride.destination?.name || ride.destination}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 font-mono text-sm tabular-nums">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        isFull && !hasAccess ? "text-danger" : "text-ink"
                      }`}
                    >
                      <Users className="h-4 w-4 text-ink-muted" />
                      {ride.participants?.length || 1}/{limit}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <Activity className="h-4 w-4 text-ink-muted" />
                      {ride.distance || "--"} km
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRideClick(ride)}
                    disabled={
                      joiningRoom === ride.roomCode || (!hasAccess && isFull)
                    }
                    className={`w-full md:w-auto px-5 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 flex items-center justify-center gap-2 ${
                      hasAccess
                        ? "bg-ground border border-topo/50 text-topo hover:bg-topo hover:text-ground"
                        : isFull
                          ? "bg-ground border border-line text-ink-muted/60 cursor-not-allowed"
                          : "bg-signal hover:bg-signal-hover text-ground"
                    }`}
                  >
                    {joiningRoom === ride.roomCode ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : hasAccess ? (
                      "Re-join Map"
                    ) : isFull ? (
                      "Room Full"
                    ) : (
                      "Join Ride"
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {filteredRides.length > 0 && (
          <div className="px-5 py-3 border-t border-line bg-ground/40 flex items-center justify-between">
            <p className="text-xs text-ink-muted font-mono tabular-nums">
              {indexOfFirstRide + 1}–
              {Math.min(indexOfLastRide, filteredRides.length)} of{" "}
              {filteredRides.length}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="p-1.5 rounded-lg border border-line bg-surface text-ink-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="p-1.5 rounded-lg border border-line bg-surface text-ink-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
