"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import SectionHeading from "./SectionHeading";
import ProductCardSkeleton from "../ProductCardSkeleton";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Offer = {
  _id: string;
  name: string;
  image: string;
  price: number;
  discountPrice: number | null;
  discountPercent: number;
};

const gridClassName = "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4";

export default function SpecialOffers() {
  const reduceMotion = useReducedMotion();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOffers() {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products/offers`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load special offers");
        }
        const data = (await response.json()) as {
          success: boolean;
          items: Offer[];
        };
        setOffers(data.items);
      } catch {
        if (!controller.signal.aborted) {
          setOffers([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOffers();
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
        eyebrow="Limited time"
        title="Special Offers"
        subtitle="Grab today's best deals before they're gone."
      />

      {loading ? (
        <div className={gridClassName}>
          {Array.from({ length: 4 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No products found
        </p>
      ) : (
        <div className={gridClassName}>
          {offers.map((offer) => (
            <Card
              key={offer._id}
              className="flex h-full w-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <AspectRatio ratio={4 / 3} className="overflow-hidden bg-muted">
                {offer.image ? (
                  <Image
                    src={offer.image}
                    alt={offer.name}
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
                <CardTitle className="line-clamp-2">{offer.name}</CardTitle>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-lg font-bold text-primary">
                    {offer.discountPrice?.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground line-through">
                    {offer.price.toFixed(2)}
                  </span>
                  <Badge variant="destructive">
                    {offer.discountPercent}% OFF
                  </Badge>
                </div>
              </CardContent>

              <CardFooter className="mt-auto">
                <Button
                  className="w-full"
                  render={<Link href={`/shop/${offer._id}`} />}
                >
                  Shop Now
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </motion.section>
  );
}
