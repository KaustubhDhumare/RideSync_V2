import RideHistoryClient from "@/components/features/RideHistoryClient";

export default function RideHistoryPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="pb-5 border-b border-line">
        <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl text-ink leading-none mb-2">
          Ride History
        </h1>
        <p className="text-sm text-ink-muted">
          Review completed and cancelled rides, distances, and pack sizes.
        </p>
      </div>

      <RideHistoryClient />
    </div>
  );
}
