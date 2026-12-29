import { ProfileSkeleton } from "@/components/ui/Skeleton";

export default function ProfileLoading() {
  return (
    <div className="max-w-5xl mx-auto">
      <ProfileSkeleton />
    </div>
  );
}
