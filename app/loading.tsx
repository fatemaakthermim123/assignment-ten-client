import { Leaf } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-4 bg-background px-4 text-foreground">
      <div className="flex items-center gap-2">
        <span className="relative flex size-10 items-center justify-center">
          <Leaf className="absolute left-0 size-7 rotate-[-35deg] fill-[#8BC34A] text-[#8BC34A]" />
          <Leaf className="absolute right-0 size-7 rotate-[35deg] fill-[#2E7D32] text-[#2E7D32]" />
        </span>
        <span className="text-3xl font-bold tracking-tight">
          <span className="text-success">Green</span>
          <span className="text-deepgreen">Basket</span>
        </span>
      </div>
      <Spinner className="size-8 text-primary" />
    </div>
  );
}
