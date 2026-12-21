"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authFetch } from "../../../lib/api";

function LoadingState() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Cancelling your payment...
        </CardContent>
      </Card>
    </main>
  );
}

function PaymentCancel() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const cancelled = useRef(false);
  const [status, setStatus] = useState<"loading" | "cancelled" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (cancelled.current) {
      return;
    }
    cancelled.current = true;

    async function cancel(): Promise<void> {
      if (!orderId) {
        setMessage("Missing order id.");
        setStatus("error");
        return;
      }

      try {
        const response = await authFetch("/api/payments/cancel", {
          method: "POST",
          body: JSON.stringify({ orderId }),
        });
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as {
            message?: string;
          };
          throw new Error(data.message ?? "Failed to cancel payment");
        }
        setStatus("cancelled");
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Failed to cancel payment",
        );
        setStatus("error");
      }
    }

    void cancel();
  }, [orderId]);

  if (status === "loading") {
    return <LoadingState />;
  }

  if (status === "error") {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Could not cancel payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{message}</p>
            <Button className="w-full" render={<Link href="/customer/cart" />}>
              Back to Cart
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CardTitle>Payment cancelled</CardTitle>
            <Badge variant="secondary">Cancelled</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">Your payment was cancelled.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="outline" render={<Link href="/customer/cart" />}>
              Back to Cart
            </Button>
            <Button render={<Link href="/shop" />}>Shop Again</Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PaymentCancel />
    </Suspense>
  );
}
