"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "../../../context/CartContext";
import { authFetch } from "../../../lib/api";

type VerifyResponse = {
  success: boolean;
  paid: boolean;
  order?: { orderNumber: string };
  message?: string;
};

type Status = "loading" | "paid" | "error";

function LoadingState() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Verifying your payment...
        </CardContent>
      </Card>
    </main>
  );
}

function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const router = useRouter();
  const { refreshCart } = useCart();
  const verified = useRef(false);
  const [status, setStatus] = useState<Status>("loading");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (verified.current) {
      return;
    }
    verified.current = true;

    async function verify(): Promise<void> {
      if (!sessionId) {
        setMessage("Missing session id.");
        setStatus("error");
        return;
      }

      try {
        const response = await authFetch(
          `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
        );
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as VerifyResponse;
          throw new Error(data.message ?? "Failed to verify payment");
        }

        const data = (await response.json()) as VerifyResponse;
        if (!data.paid) {
          router.replace("/payment/fail");
          return;
        }

        await refreshCart();
        setOrderNumber(data.order?.orderNumber ?? "");
        setStatus("paid");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to verify payment");
        setStatus("error");
      }
    }

    void verify();
  }, [sessionId, router, refreshCart]);

  if (status === "loading") {
    return <LoadingState />;
  }

  if (status === "error") {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Payment verification failed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{message}</p>
            <Button className="w-full" render={<Link href="/shop" />}>
              Continue Shopping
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
            <CardTitle>Payment Successful</CardTitle>
            <Badge>Paid</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            Thank you for your order. Your payment has been confirmed.
          </p>
          {orderNumber && (
            <p className="font-medium">
              Order number: <span className="font-bold">{orderNumber}</span>
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button render={<Link href="/customer/orders" />}>
              View My Orders
            </Button>
            <Button variant="outline" render={<Link href="/shop" />}>
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PaymentSuccess />
    </Suspense>
  );
}
