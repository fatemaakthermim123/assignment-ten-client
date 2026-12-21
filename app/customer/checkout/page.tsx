"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "../../../context/AuthContext";
import { useCart, type CartItem, type CartSummary } from "../../../context/CartContext";
import { authFetch } from "../../../lib/api";

type DeliveryForm = {
  name: string;
  phone: string;
  address: string;
};

function DeliveryFormCard({
  form,
  onChange,
}: {
  form: DeliveryForm;
  onChange: (field: keyof DeliveryForm, value: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="customerName">Customer Name</Label>
          <Input
            id="customerName"
            autoComplete="name"
            placeholder="Your name"
            value={form.name}
            onChange={(event) => onChange("name", event.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contactNumber">Contact Number</Label>
          <Input
            id="contactNumber"
            type="tel"
            autoComplete="tel"
            placeholder="Your phone number"
            value={form.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="deliveryAddress">Delivery Address</Label>
          <Input
            id="deliveryAddress"
            autoComplete="street-address"
            placeholder="Street address"
            value={form.address}
            onChange={(event) => onChange("address", event.target.value)}
            required
          />
        </div>
      </CardContent>
    </Card>
  );
}

function PaymentCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Method</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-primary bg-primary/5 p-4">
          <div className="flex items-center gap-3">
            <span
              className="flex size-4 shrink-0 items-center justify-center rounded-full border-[5px] border-primary"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">Pay with Card (Stripe)</p>
              <p className="text-sm text-muted-foreground">
                Secure checkout powered by Stripe
              </p>
            </div>
          </div>
          <Badge variant="secondary">Selected</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryCard({ items, summary }: { items: CartItem[]; summary: CartSummary }) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Store: {items[0]?.storeName ?? "-"}
          </p>
          {items.map((item) => {
            const unitPrice =
              item.discountPrice !== null && item.discountPrice < item.price
                ? item.discountPrice
                : item.price;
            return (
              <div key={item.productId} className="flex justify-between gap-3 text-sm">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{(unitPrice * item.quantity).toFixed(2)}</span>
              </div>
            );
          })}
        </div>

        <div className="space-y-2 border-t pt-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{summary.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Discount</span>
            <span>{summary.discount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Delivery charge</span>
            <span>{summary.deliveryCharge.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 font-bold">
            <span>Payable total</span>
            <span>{summary.payableTotal.toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card>
          <CardContent className="space-y-3 py-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </CardContent>
        </Card>
        <Skeleton className="h-32 w-full" />
      </div>
      <Card className="h-fit">
        <CardContent className="space-y-3 py-6">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, loading } = useCart();
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const form: DeliveryForm = {
    name: name ?? user?.name ?? "",
    phone,
    address,
  };

  function updateField(field: keyof DeliveryForm, value: string): void {
    if (field === "name") {
      setName(value);
    } else if (field === "phone") {
      setPhone(value);
    } else {
      setAddress(value);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const deliveryAddress = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };
    if (
      !deliveryAddress.name ||
      !deliveryAddress.phone ||
      !deliveryAddress.address
    ) {
      toast.error("Please fill in all delivery fields");
      return;
    }
    if (cart.items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setSubmitting(true);
    try {
      const response = await authFetch("/api/checkout", {
        method: "POST",
        body: JSON.stringify({ deliveryAddress, paymentMethod: "stripe" }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message ?? "Failed to start checkout");
      }

      const data = (await response.json()) as { url: string | null };
      if (!data.url) {
        throw new Error("Stripe checkout URL is unavailable");
      }
      window.location.assign(data.url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to start checkout",
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-deepgreen">Checkout</h1>

      {loading ? (
        <CheckoutSkeleton />
      ) : cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
          <p className="text-lg font-medium">Your cart is empty</p>
          <Button render={<Link href="/shop" />}>Shop Now</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <DeliveryFormCard form={form} onChange={updateField} />
            <PaymentCard />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Processing..." : "Pay Now"}
            </Button>
          </div>
          <SummaryCard items={cart.items} summary={cart.summary} />
        </form>
      )}
    </main>
  );
}
