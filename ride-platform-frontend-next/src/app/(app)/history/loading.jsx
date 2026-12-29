import { HistoryTableSkeleton } from "@/components/ui/Skeleton";

export default function HistoryLoading() {
  return (
    <div className="max-w-6xl mx-auto plate rounded-xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <tbody>
          <HistoryTableSkeleton rows={5} />
        </tbody>
      </table>
    </div>
  );
}
