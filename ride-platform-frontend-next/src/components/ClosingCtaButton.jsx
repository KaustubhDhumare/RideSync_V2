"use client";

import { useContext } from "react";
import Link from "next/link";
import { AuthContext } from "@/context/AuthContext";

export default function ClosingCtaButton() {
  const { user } = useContext(AuthContext);

  return (
    <Link
      href={user ? "/create-ride" : "/register"}
      className="px-7 py-3.5 rounded-lg bg-ground hover:bg-surface text-ink font-bold text-sm tracking-wide transition-colors shrink-0"
    >
      {user ? "Create New Ride" : "Create Free Account"}
    </Link>
  );
}
