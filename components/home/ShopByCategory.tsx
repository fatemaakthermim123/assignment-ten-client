"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import SectionHeading from "./SectionHeading";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type Category = {
  _id: string;
  name: string;
  slug: string;
};

const gridClassName = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4";

export default function ShopByCategory() {
  const reduceMotion = useReducedMotion();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categories`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load categories");
        }
        const data = (await response.json()) as {
          success: boolean;
          items: Category[];
        };
        setCategories(data.items);
      } catch {
        if (!controller.signal.aborted) {
          setCategories([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCategories();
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
      <SectionHeading
        eyebrow="Categories"
        title="Shop by Category"
        subtitle="Explore our fresh aisles and find what you need."
      />

      {loading ? (
        <div className={gridClassName}>
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No categories found
        </p>
      ) : (
        <div className={gridClassName}>
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/shop?category=${category._id}`}
              className="h-full"
            >
              <Card className="flex h-28 w-full flex-col items-center justify-center gap-2 transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                  {category.name.charAt(0).toUpperCase()}
                </span>
                <span className="px-2 text-center text-sm font-medium">
                  {category.name}
                </span>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </motion.section>
  );
}
