import { CardSkeleton, ChartSkeleton } from '@/components/dashboard/skeleton';
export default function Loading() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Loading your workspace</span>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <ChartSkeleton />
    </div>
  );
}
