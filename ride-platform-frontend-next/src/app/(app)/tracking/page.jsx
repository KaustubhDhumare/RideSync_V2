import LiveTrackingClient from "@/components/features/LiveTrackingClient";

export default function LiveTrackingPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="pb-5 border-b border-line">
        <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl text-ink leading-none mb-2">
          Live Tracking Hub
        </h1>
        <p className="text-sm text-ink-muted">
          Join an active public route or enter a private room code to sync your
          map.
        </p>
      </div>

      <LiveTrackingClient />
    </div>
  );
}
