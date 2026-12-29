"use client";

import { useState, useContext, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Route,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { RideContext } from "@/context/RideContext";
import { AuthContext } from "@/context/AuthContext";
import { HistoryTableSkeleton } from "@/components/ui/Skeleton";

export default function RideHistoryClient() {
  const { userRides, hasLoadedUserRides, fetchUserRides, isLoading } =
    useContext(RideContext);
  const { refreshUser } = useContext(AuthContext);

  const [currentPage, setCurrentPage] = useState(1);
  const ridesPerPage = 10;

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    fetchUserRides();
    refreshUser();
  }, [fetchUserRides, refreshUser]);

  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate]);

  const pastRides = userRides.filter(
    (r) => r.status === "completed" || r.status === "cancelled"
  );

  const filteredRides = pastRides.filter((ride) => {
    if (!startDate && !endDate) return true;
    const rDate = new Date(ride.date);
    const sDate = startDate ? new Date(startDate) : null;
    const eDate = endDate ? new Date(endDate) : null;

    if (sDate && rDate < sDate) return false;
    if (eDate && rDate > eDate) return false;
    return true;
  });

  const indexOfLastRide = currentPage * ridesPerPage;
  const indexOfFirstRide = indexOfLastRide - ridesPerPage;
  const currentRides = filteredRides.slice(indexOfFirstRide, indexOfLastRide);
  const totalPages = Math.ceil(filteredRides.length / ridesPerPage);
  const showInitialSkeleton = isLoading && !hasLoadedUserRides;

  return (
    <div className="space-y-6">
      <div className="plate rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 mr-1">
          <Calendar className="h-4 w-4 text-signal" />
          <span className="text-xs font-semibold text-ink">Date Range</span>
        </div>

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          aria-label="Start date"
          className="px-3 py-2 rounded-lg bg-ground border border-line-strong text-sm text-ink focus:border-signal outline-none [color-scheme:dark]"
        />
        <span className="text-xs text-ink-muted">to</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          aria-label="End date"
          className="px-3 py-2 rounded-lg bg-ground border border-line-strong text-sm text-ink focus:border-signal outline-none [color-scheme:dark]"
        />

        {(startDate || endDate) && (
          <button
            type="button"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-danger bg-danger/10 hover:bg-danger/20 border border-danger/30 px-3 py-2 rounded-lg transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="plate rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-ground/60 border-b border-line text-ink-muted text-xs font-semibold">
                <th className="px-5 py-3.5">Ride</th>
                <th className="px-5 py-3.5">Route</th>
                <th className="px-5 py-3.5">Distance</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {showInitialSkeleton ? (
                <HistoryTableSkeleton rows={5} />
              ) : currentRides.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-14 text-sm text-ink-muted"
                  >
                    No past rides found in this date range.
                  </td>
                </tr>
              ) : (
                currentRides.map((ride) => (
                  <tr
                    key={ride._id}
                    className="hover:bg-surface-raised/40 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="font-bold text-ink text-sm mb-0.5">
                        {ride.name}
                      </div>
                      <div className="text-xs text-ink-muted font-mono tabular-nums">
                        {ride.date}{" "}
                        <span className="mx-1 text-line-strong">|</span>{" "}
                        {ride.roomCode}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs sm:text-sm space-y-1">
                      <div className="flex items-center gap-2 text-ink">
                        <MapPin className="h-3.5 w-3.5 text-signal shrink-0" />
                        <span className="truncate max-w-[230px]">
                          {ride.startLocation?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-ink-muted">
                        <Route className="h-3.5 w-3.5 text-topo shrink-0" />
                        <span className="truncate max-w-[230px]">
                          {ride.destination?.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="text-sm font-mono font-bold text-ink tabular-nums">
                        {ride.distance} km
                      </div>
                      <div className="text-xs text-ink-muted">
                        {ride.participants?.length || 1} riders
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold uppercase border ${
                          ride.status === "completed"
                            ? "bg-topo/10 text-topo border-topo/30"
                            : "bg-danger/10 text-danger border-danger/30"
                        }`}
                      >
                        {ride.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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
