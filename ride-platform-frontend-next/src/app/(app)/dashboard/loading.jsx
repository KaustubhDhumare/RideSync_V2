import { DashboardSkeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="max-w-6xl mx-auto">
      <DashboardSkeleton />
    </div>
  );
}
