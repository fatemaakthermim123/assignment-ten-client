"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import { motion, useReducedMotion } from "framer-motion";

import SectionHeading from "./SectionHeading";
import ProductCard from "../ProductCard";
import ProductCardSkeleton from "../ProductCardSkeleton";
import { Button } from "@/components/ui/button";

type Product = ComponentProps<typeof ProductCard>["product"];

const gridClassName =
  "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4";

export default function FeaturedProducts() {
  const reduceMotion = useReducedMotion();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFeatured() {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products/featured`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load featured products");
        }
        const data = (await response.json()) as {
          success: boolean;
          items: Product[];
        };
        setItems(data.items);
      } catch {
        if (!controller.signal.aborted) {
          setItems([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFeatured();
    return () => controller.abort();
  }, []);

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduceMotion ? 0 : 0.6 }}
      className="mx-auto w-full max-w-7xl px-4 py-16 md:py-24"
    >
      <div className="flex items-center justify-between gap-4">
        <SectionHeading
          eyebrow="Fresh picks"
          title="Featured Products"
          subtitle="Hand-picked favourites, ready for your basket."
        />
        <Button variant="outline" render={<Link href="/shop" />}>
          View All
        </Button>
      </div>

      {loading ? (
        <div className={gridClassName}>
          {Array.from({ length: 8 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No products found
        </p>
      ) : (
        <div className={gridClassName}>
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </motion.section>
  );
}
