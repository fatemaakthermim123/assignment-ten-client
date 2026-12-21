"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentFailPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CardTitle>Payment failed</CardTitle>
            <Badge variant="destructive">Failed</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            We could not complete your payment. Please try again.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="outline" render={<Link href="/customer/cart" />}>
              Back to Cart
            </Button>
            <Button render={<Link href="/customer/checkout" />}>Try Again</Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
