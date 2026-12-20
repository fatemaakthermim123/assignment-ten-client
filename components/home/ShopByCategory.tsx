"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import SectionHeading from "./SectionHeading";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type Category = {
  _id: string;
  name: string;
  slug: string;
  image: string;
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
            <Skeleton key={index} className="aspect-[4/3] w-full rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No categories found
        </p>
      ) : (
        <div className={gridClassName}>
          {categories.map((category, index) => (
            <motion.a
              key={category._id}
              href={`/shop?category=${category._id}`}
              className="group h-full rounded-2xl border-2 border-transparent transition-colors duration-300 hover:border-primary"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
                delay: reduceMotion ? 0 : index * 0.08,
              }}
            >
              {category.image ? (
                <Card className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.08]"
                  />
                  <div className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-gradient-to-t from-black/70 via-black/40 to-transparent px-3 py-2">
                    <span className="text-sm font-medium text-white">
                      {category.name}
                    </span>
                  </div>
                </Card>
              ) : (
                <Card className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                    {category.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="px-2 text-center text-sm font-medium">
                    {category.name}
                  </span>
                </Card>
              )}
            </motion.a>
          ))}
        </div>
      )}
    </motion.section>
  );
}
