"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart, type CartItem, type CartSummary } from "../../../context/CartContext";

function CartItemRow({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCart();
  const discounted =
    item.discountPrice !== null && item.discountPrice < item.price;
  const unitPrice =
    item.discountPrice !== null && item.discountPrice < item.price
      ? item.discountPrice
      : item.price;

  return (
    <Card>
      <CardContent className="flex gap-4 py-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              unoptimized
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center text-xs text-muted-foreground">
              No image
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-muted-foreground">{item.storeName}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void removeItem(item.productId)}
            >
              Remove
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted-foreground">Unit: {item.unit}</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Decrease quantity"
                disabled={item.quantity <= 1}
                onClick={() =>
                  void updateQuantity(item.productId, item.quantity - 1)
                }
              >
                −
              </Button>
              <span className="w-8 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label="Increase quantity"
                disabled={item.quantity >= item.stock}
                onClick={() =>
                  void updateQuantity(item.productId, item.quantity + 1)
                }
              >
                +
              </Button>
            </div>

            <div className="ml-auto text-right">
              <p className="font-bold">
                {unitPrice.toFixed(2)} / {item.unit}
              </p>
              {discounted && (
                <p className="text-sm text-muted-foreground line-through">
                  {item.price.toFixed(2)}
                </p>
              )}
              <p className="text-sm">
                Line total: {(unitPrice * item.quantity).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryCard({ summary }: { summary: CartSummary }) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Total quantity</span>
          <span>{summary.totalQuantity}</span>
        </div>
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

        <Button className="w-full" render={<Link href="/customer/checkout" />}>
          Proceed to Checkout
        </Button>
        <Link
          href="/shop"
          className="block text-center text-sm text-primary hover:underline"
        >
          Continue Shopping
        </Link>
      </CardContent>
    </Card>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index}>
            <CardContent className="flex gap-4 py-4">
              <Skeleton className="size-20 shrink-0" />
              <div className="flex flex-1 flex-col gap-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-8 w-32" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="h-fit">
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function CartPage() {
  const { cart, loading } = useCart();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-deepgreen">My Cart</h1>

      {loading ? (
        <CartSkeleton />
      ) : cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
          <p className="text-lg font-medium">Your cart is empty</p>
          <Button render={<Link href="/shop" />}>Shop Now</Button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {cart.items.map((item) => (
              <CartItemRow key={item.productId} item={item} />
            ))}
          </div>
          <SummaryCard summary={cart.summary} />
        </div>
      )}
    </main>
  );
}
