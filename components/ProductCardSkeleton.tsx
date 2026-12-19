import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductCardSkeleton() {
  return (
    <Card className="flex h-full w-full flex-col overflow-hidden">
      <AspectRatio ratio={4 / 3} className="overflow-hidden bg-muted">
        <Skeleton className="size-full rounded-none" />
      </AspectRatio>

      <CardHeader className="gap-1">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-5 w-14 shrink-0 rounded-4xl" />
        </div>
        <CardDescription>
          <Skeleton className="h-3 w-2/5" />
        </CardDescription>
        <CardDescription>
          <Skeleton className="h-3 w-1/3" />
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-5 w-24 rounded-4xl" />
      </CardContent>

      <CardFooter className="mt-auto flex gap-2">
        <Skeleton className="h-8 flex-1 rounded-[10px]" />
        <Skeleton className="h-8 flex-1 rounded-[10px]" />
      </CardFooter>
    </Card>
  );
}
