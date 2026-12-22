"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: unknown; reset: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-5 bg-background px-4 text-center text-foreground">
      <h2 className="text-2xl font-bold text-deepgreen">Something went wrong</h2>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset}>
          Try Again
        </Button>
        <Button type="button" variant="outline" render={<Link href="/" />}>
          Go Home
        </Button>
      </div>
    </div>
  );
}
