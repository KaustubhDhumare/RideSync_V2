import CreateRideClient from "@/components/features/CreateRideClient";

export default function CreateRidePage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-5 border-b border-line">
        <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl text-ink leading-none mb-2">
          Create Ride Room
        </h1>
        <p className="text-sm text-ink-muted">
          Set your route, schedule departure, and generate a shareable room code.
        </p>
      </div>

      <CreateRideClient />
    </div>
  );
}
