import { RideListSkeleton } from "@/components/ui/Skeleton";

export default function TrackingLoading() {
  return (
    <div className="max-w-6xl mx-auto plate rounded-xl overflow-hidden">
      <RideListSkeleton rows={5} />
    </div>
  );
}
