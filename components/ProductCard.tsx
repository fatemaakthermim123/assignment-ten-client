"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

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
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

type Product = {
  _id: string;
  name: string;
  image: string;
  categoryName: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  description?: string;
  categoryId?: string;
  storeId?: string;
  createdAt?: string;
};

function getAvailability(stock: number) {
  if (stock <= 0) {
    return {
      label: "Out of Stock",
      variant: "destructive" as const,
      dot: "bg-destructive",
    };
  }
  if (stock <= 5) {
    return {
      label: "Low Stock",
      variant: "outline" as const,
      dot: "bg-amber-500",
    };
  }
  return {
    label: "In Stock",
    variant: "secondary" as const,
    dot: "bg-green-600",
  };
}

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart, clearAndAdd } = useCart();
  const [adding, setAdding] = useState(false);
  const [conflict, setConflict] = useState<{
    productId: string;
    quantity: number;
  } | null>(null);

  const detailsHref = `/shop/${product._id}`;
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice !== undefined;
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(
          (((product.price - product.discountPrice!) / product.price) * 100),
        )
      : 0;
  const availability = getAvailability(product.stock);

  async function handleAddToCart(): Promise<void> {
    if (!user) {
      router.push(`/login?redirect=${detailsHref}`);
      return;
    }

    setAdding(true);
    try {
      const result = await addToCart(product._id, 1);
      if (result === "conflict") {
        setConflict({ productId: product._id, quantity: 1 });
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

  return (
    <motion.div
      className="h-full"
      whileHover={{ y: -6, boxShadow: "0 18px 40px rgba(0, 0, 0, 0.18)" }}
      transition={{ duration: 0.25 }}
    >
      <Card
        className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl ${
          product.stock === 0 ? "opacity-60" : ""
        }`}
      >
        <AspectRatio ratio={4 / 3} className="relative overflow-hidden bg-muted">
          {hasDiscount && (
            <Badge className="absolute top-2 left-2 z-10 h-5 px-1.5 text-[10px] bg-primary text-white">
              {discountPercent}% OFF
            </Badge>
          )}
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
              No image
            </div>
          )}
        </AspectRatio>

      <CardHeader className="gap-1">
        <CardTitle className="line-clamp-2">{product.name}</CardTitle>
        <CardDescription className="text-xs">{product.storeName}</CardDescription>
        <CardDescription className="text-xs">{product.categoryName}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-primary">
            {(hasDiscount ? product.discountPrice! : product.price).toFixed(2)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through">
              {product.price.toFixed(2)}
            </span>
          )}
          <span className="text-xs text-muted-foreground">{product.unit}</span>
        </div>
        <Badge variant={availability.variant} className="w-fit">
          <span className={`size-2 rounded-full ${availability.dot}`} />
          {availability.label}
        </Badge>
      </CardContent>

      <CardFooter className="mt-auto flex gap-2">
        <Button
          variant="outline"
          className="flex-1"
          render={<Link href={detailsHref} />}
        >
          View Details
        </Button>
        {user?.role !== "manager" && user?.role !== "admin" && (
          <Button
            className="flex-1"
            disabled={product.stock === 0 || adding}
            onClick={() => void handleAddToCart()}
          >
            {adding ? "Adding..." : "Add to Cart"}
          </Button>
        )}
      </CardFooter>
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
      </Card>
    </motion.div>
  );
}
