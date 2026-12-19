"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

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

  function handleAddToCart() {
    if (!user) {
      router.push(`/login?redirect=${detailsHref}`);
      return;
    }
    toast("Cart coming soon");
  }

  return (
    <Card className="flex h-full w-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <AspectRatio ratio={4 / 3} className="overflow-hidden bg-muted">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
      </AspectRatio>

      <CardHeader className="gap-1">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2">{product.name}</CardTitle>
          {hasDiscount && (
            <Badge variant="destructive">{discountPercent}% OFF</Badge>
          )}
        </div>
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
        <Button
          className="flex-1"
          disabled={product.stock === 0}
          onClick={handleAddToCart}
        >
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
