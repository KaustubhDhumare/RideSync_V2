"use client";

import { useContext } from "react";
import Link from "next/link";
import { AuthContext } from "@/context/AuthContext";

export default function HeroActions() {
  const { user } = useContext(AuthContext);

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
      <Link
        href={user ? "/create-ride" : "/register"}
        className="px-7 py-3.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm tracking-wide transition-colors text-center"
      >
        {user ? "Create Ride Room" : "Start a Ride Room"}
      </Link>
      <Link
        href={user ? "/dashboard" : "/login"}
        className="px-7 py-3.5 rounded-lg bg-surface hover:bg-surface-raised border border-line-strong text-ink font-semibold text-sm transition-colors text-center"
      >
        {user ? "Open Dashboard" : "Join Existing Ride"}
      </Link>
    </div>
  );
}
