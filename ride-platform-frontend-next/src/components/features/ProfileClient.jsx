"use client";

import { useContext } from "react";
import Link from "next/link";
import { Mail, Phone, Calendar, Route, Activity } from "lucide-react";
import { AuthContext } from "@/context/AuthContext";

export default function ProfileClient() {
  const { user } = useContext(AuthContext);

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Recently Joined";

  return (
    <div className="space-y-8">
      {/* Identity Header */}
      <div className="plate rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="h-24 w-24 rounded-xl bg-ground border border-line-strong flex items-center justify-center text-3xl text-signal font-bold overflow-hidden uppercase shrink-0">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || "Rider"}
                className="h-full w-full object-cover"
              />
            ) : (
              user?.name?.charAt(0) || "U"
            )}
          </div>
          <div>
            <h1 className="font-display font-extrabold uppercase text-4xl text-ink leading-none mb-2">
              {user?.name || "Rider Name"}
            </h1>
            <p className="text-sm text-ink-muted">Member since {memberSince}</p>
          </div>
        </div>

        <Link
          href="/settings"
          prefetch={true}
          className="px-5 py-2.5 rounded-lg bg-ground hover:bg-surface-raised border border-line-strong hover:border-signal text-ink text-sm font-semibold transition-colors text-center shrink-0"
        >
          Edit Profile
        </Link>
      </div>

      {/* Details & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 plate rounded-xl p-6 space-y-4">
          <h2 className="font-display font-bold uppercase text-2xl text-ink border-b border-line pb-2.5">
            Contact Details
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 py-2 border-b border-line">
              <Mail className="h-4 w-4 text-signal shrink-0" />
              <span className="text-ink truncate">
                {user?.email || "Not provided"}
              </span>
            </div>
            <div className="flex items-center gap-3 py-2 border-b border-line">
              <Phone className="h-4 w-4 text-signal shrink-0" />
              <span className="text-ink font-mono">
                {user?.phone || "Not provided"}
              </span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <Calendar className="h-4 w-4 text-topo shrink-0" />
              <span className="text-ink">{memberSince}</span>
            </div>
          </div>
        </section>

        <div className="lg:col-span-7 space-y-6">
          <section className="plate rounded-xl grid grid-cols-2 divide-x divide-line overflow-hidden">
            <div className="p-6">
              <Route className="h-5 w-5 text-signal mb-3" />
              <p className="font-mono font-bold text-3xl text-ink tabular-nums">
                {user?.totalRides || 0}
              </p>
              <p className="text-xs text-ink-muted mt-1">Total Routes</p>
            </div>
            <div className="p-6">
              <Activity className="h-5 w-5 text-topo mb-3" />
              <p className="font-mono font-bold text-3xl text-ink tabular-nums">
                {user?.totalDistance
                  ? Number(user.totalDistance).toFixed(1)
                  : "0.0"}
                <span className="text-sm font-sans text-ink-muted ml-1">km</span>
              </p>
              <p className="text-xs text-ink-muted mt-1">Distance Logged</p>
            </div>
          </section>

          <section className="plate rounded-xl p-6">
            <h2 className="font-display font-bold uppercase text-2xl text-ink mb-3">
              About
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-wrap">
              {user?.bio || "No rider bio added yet."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
