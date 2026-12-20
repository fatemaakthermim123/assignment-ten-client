"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { useAuth } from "../../../context/AuthContext";
import { useCart } from "../../../context/CartContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

type Product = {
  _id: string;
  name: string;
  description: string;
  image: string;
  categoryName: string;
  storeId: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  stock: number;
};

function getAvailability(stock: number) {
  if (stock <= 0) {
    return { label: "Out of Stock", dot: "bg-destructive" };
  }
  if (stock <= 5) {
    return { label: "Low Stock", dot: "bg-amber-500" };
  }
  return { label: "In Stock", dot: "bg-green-600" };
}

function ProductDetail() {
  const params = useParams<{ productId: string }>();
  const rawId = params.productId;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addToCart, clearAndAdd } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [conflict, setConflict] = useState<{
    productId: string;
    quantity: number;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=/shop/${id}`);
    }
  }, [authLoading, user, router, id]);

  useEffect(() => {
    if (!user) {
      return;
    }
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Product not found");
        }
        const data = (await response.json()) as {
          success: boolean;
          product: Product;
        };
        setProduct(data.product);
        setQuantity(1);
      } catch {
        if (!controller.signal.aborted) {
          setNotFound(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id, user]);

  if (authLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Skeleton className="mb-6 h-4 w-64" />
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-8 w-full" />
          </div>
        </div>
      </main>
    );
  }

  async function handleAddToCart(): Promise<void> {
    setAdding(true);
    try {
      const result = await addToCart(id, quantity);
      if (result === "conflict") {
        setConflict({ productId: id, quantity });
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleClearAndAdd(): Promise<void> {
    if (!conflict) {
      return;
    }
    const pending = conflict;
    setConflict(null);
    setAdding(true);
    try {
      await clearAndAdd(pending.productId, pending.quantity);
    } finally {
      setAdding(false);
    }
  }

  if (notFound || !product) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Button render={<Link href="/shop" />}>Back to Shop</Button>
      </main>
    );
  }

  const hasDiscount = product.discountPrice != null;
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(
          (((product.price - product.discountPrice!) / product.price) * 100),
        )
      : 0;
  const availability = getAvailability(product.stock);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/shop" />}>Shop</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
              No image
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold text-deepgreen">{product.name}</h1>
            <Badge variant="secondary" className="w-fit">
              {product.categoryName}
            </Badge>
          </div>

          <p className="text-muted-foreground">{product.description}</p>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">
              {(hasDiscount ? product.discountPrice! : product.price).toFixed(2)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-muted-foreground line-through">
                  Regular: {product.price.toFixed(2)}
                </span>
                <Badge variant="destructive">{discountPercent}% OFF</Badge>
              </>
            )}
            <span className="text-sm text-muted-foreground">{product.unit}</span>
          </div>

          <Badge variant="outline" className="w-fit">
            <span className={`size-2 rounded-full ${availability.dot}`} />
            {availability.label}
          </Badge>

          <Card>
            <CardHeader>
              <CardTitle>Store</CardTitle>
            </CardHeader>
            <CardContent>{product.storeName}</CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </Button>
              <span className="w-8 text-center text-sm font-medium">
                {quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label="Increase quantity"
                disabled={quantity >= product.stock}
                onClick={() =>
                  setQuantity((value) => Math.min(product.stock, value + 1))
                }
              >
                +
              </Button>
            </div>
            <span className="text-sm text-muted-foreground">
              {product.stock} available
            </span>
          </div>

          {user?.role !== "manager" && user?.role !== "admin" && (
            <Button
              className="w-full md:w-fit"
              disabled={product.stock === 0 || adding}
              onClick={() => void handleAddToCart()}
            >
              {adding ? "Adding..." : "Add to Cart"}
            </Button>
          )}
        </div>
      </div>

      <AlertDialog
        open={conflict !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConflict(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cart conflict</AlertDialogTitle>
            <AlertDialogDescription>
              Your cart has items from another store. Clear the cart and add
              this item?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleClearAndAdd()}>
              Clear and add
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-20">
          <Spinner className="size-8" />
        </div>
      }
    >
      <ProductDetail />
    </Suspense>
  );
}
