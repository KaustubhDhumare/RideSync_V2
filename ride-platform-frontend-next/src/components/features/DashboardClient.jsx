"use client";

import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Map as MapIcon,
  ChevronLeft,
  ChevronRight,
  Route,
  Activity,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { RideContext } from "@/context/RideContext";
import { RideListSkeleton } from "@/components/ui/Skeleton";

export default function DashboardClient() {
  const { user, refreshUser } = useContext(AuthContext);
  const { userRides, hasLoadedUserRides, fetchUserRides, isLoading } =
    useContext(RideContext);
  const router = useRouter();

  const [joinCode, setJoinCode] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ridesPerPage = 5;

  useEffect(() => {
    fetchUserRides();
    refreshUser();
  }, [fetchUserRides, refreshUser]);

  const handleJoinByCode = (e) => {
    e.preventDefault();
    if (joinCode.trim()) {
      router.push(`/tracking/${joinCode.trim().toUpperCase()}`);
    }
  };

  const activeCount = userRides.filter((r) => r.status === "active").length;
  const totalDistance = user?.totalDistance
    ? Number(user.totalDistance).toFixed(1)
    : "0.0";

  const indexOfLastRide = currentPage * ridesPerPage;
  const indexOfFirstRide = indexOfLastRide - ridesPerPage;
  const currentRides = userRides.slice(indexOfFirstRide, indexOfLastRide);
  const totalPages = Math.ceil(userRides.length / ridesPerPage);
  const showInitialSkeleton = isLoading && !hasLoadedUserRides;

  return (
    <div className="space-y-8">
      {/* Telemetry Ledger Strip */}
      <div className="plate rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden">
        <div className="p-5 sm:p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-ink-muted mb-1">
              Total Rides
            </p>
            <p className="font-mono font-bold text-3xl text-ink tabular-nums">
              {user?.totalRides || 0}
            </p>
          </div>
          <Route className="h-5 w-5 text-ink-muted" />
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-ink-muted mb-1">
              Active Rooms
            </p>
            <p className="font-mono font-bold text-3xl text-topo tabular-nums">
              {activeCount}
            </p>
          </div>
          <MapIcon className="h-5 w-5 text-topo" />
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-ink-muted mb-1">
              Total Distance
            </p>
            <p className="font-mono font-bold text-3xl text-ink tabular-nums">
              {totalDistance}
              <span className="text-sm font-sans text-ink-muted ml-1">km</span>
            </p>
          </div>
          <Activity className="h-5 w-5 text-signal" />
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold uppercase text-2xl text-ink">
              My Garage Rooms
            </h2>
            <Link
              href="/history"
              prefetch={true}
              className="text-xs font-semibold text-topo hover:text-ink transition-colors"
            >
              View History
            </Link>
          </div>

          <div className="plate rounded-xl overflow-hidden min-h-[240px] flex flex-col">
            {showInitialSkeleton ? (
              <RideListSkeleton rows={4} />
            ) : userRides.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-6">
                <p className="text-sm text-ink-muted mb-4">
                  You have not created or joined any ride rooms yet.
                </p>
                <Link
                  href="/create-ride"
                  className="px-4 py-2 rounded-lg bg-surface-raised border border-line-strong text-sm font-semibold text-ink hover:border-signal transition-colors"
                >
                  Create your first ride
                </Link>
              </div>
            ) : (
              <>
                <div className="divide-y divide-line flex-1">
                  {currentRides.map((ride) => (
                    <div
                      key={ride._id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-raised/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap mb-1">
                          <h3 className="font-bold text-ink truncate">
                            {ride.name}
                          </h3>
                          <span
                            className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded border ${
                              ride.status === "active"
                                ? "text-topo bg-topo/10 border-topo/30"
                                : ride.status === "completed"
                                  ? "text-ink-muted bg-ground border-line"
                                  : "text-caution bg-caution/10 border-caution/30"
                            }`}
                          >
                            {ride.status}
                          </span>
                          <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-ground border border-line text-ink-muted">
                            {ride.visibility}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted font-mono tabular-nums">
                          {ride.date}{" "}
                          <span className="mx-1.5 text-line-strong">|</span>{" "}
                          <span className="text-ink">{ride.roomCode}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => router.push(`/tracking/${ride.roomCode}`)}
                        className="w-full sm:w-auto px-4 py-2 rounded-lg bg-ground hover:bg-signal border border-line-strong hover:border-signal text-ink hover:text-ground text-xs font-bold transition-colors shrink-0"
                      >
                        {ride.status === "active" ? "Re-join Map" : "View Room"}
                      </button>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="px-5 py-3 border-t border-line bg-ground/40 flex items-center justify-between">
                    <span className="text-xs text-ink-muted font-mono tabular-nums">
                      Page {currentPage} of {totalPages}
                    </span>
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
              </>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display font-bold uppercase text-2xl text-ink">
            Quick Join
          </h2>
          <form
            onSubmit={handleJoinByCode}
            className="plate rounded-xl p-6 space-y-4"
          >
            <p className="text-sm text-ink-muted leading-relaxed">
              Enter an invite room code from a rider in your group to jump
              directly onto the map.
            </p>
            <div className="space-y-3">
              <label htmlFor="dash-join-code" className="sr-only">
                Room code
              </label>
              <input
                id="dash-join-code"
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Room code (e.g. X7K9P2)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none uppercase font-mono text-sm transition-colors"
              />
              <button
                type="submit"
                disabled={!joinCode.trim()}
                className="w-full py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Open Room
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
