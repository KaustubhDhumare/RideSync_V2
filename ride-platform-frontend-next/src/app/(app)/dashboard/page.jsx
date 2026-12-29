import Link from "next/link";
import { PlusCircle } from "lucide-react";
import DashboardClient from "@/components/features/DashboardClient";

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl text-ink leading-none mb-2">
            Rider Console
          </h1>
          <p className="text-sm text-ink-muted">
            Manage your ride rooms or jump straight into an active map.
          </p>
        </div>
        <Link
          href="/create-ride"
          prefetch={true}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          New Ride Room
        </Link>
      </div>

      <DashboardClient />
    </div>
  );
}
