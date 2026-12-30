import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-8 w-32" />
      </div>
      <Skeleton className="h-36" />
      <Skeleton className="h-52" />
      <Skeleton className="h-28" />
      <Skeleton className="h-24" />
    </div>
  );
}
