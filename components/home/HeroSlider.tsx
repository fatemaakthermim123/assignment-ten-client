"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

const slides = [
  {
    image: "/slide1.jpeg",
    heading: "Fresh Groceries, Better Life",
    description: "Everyday essentials, hand-picked and delivered fresh to your door.",
  },
  {
    image: "/slide2.jpeg",
    heading: "Farm-Fresh Vegetables & Fruits",
    description: "Seasonal produce sourced directly from trusted local growers.",
  },
  {
    image: "/slide3.jpeg",
    heading: "Fast Home Delivery, Every Day",
    description: "Skip the queue — your grocery order arrives right on time.",
  },
];

export default function HeroSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      5000,
    );
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[index];

  return (
    <section className="relative h-[420px] w-full overflow-hidden md:h-[560px] my-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt={slide.heading}
            fill
            loading={index === 0 ? "eager" : undefined}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative z-10 flex h-full flex-col items-start justify-center gap-4 px-6 text-white md:px-16"
          >
            <h1 className="max-w-2xl text-3xl font-bold md:text-5xl">
              {slide.heading}
            </h1>
            <p className="max-w-xl text-base md:text-lg">{slide.description}</p>
            <Button size="lg" render={<Link href="/shop" />}>
              Shop Now
            </Button>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <Button
        variant="outline"
        size="icon"
        aria-label="Previous slide"
        className="absolute top-1/2 left-4 z-20 -translate-y-1/2"
        onClick={() =>
          setIndex((current) => (current - 1 + slides.length) % slides.length)
        }
      >
        <ChevronLeft />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next slide"
        className="absolute top-1/2 right-4 z-20 -translate-y-1/2"
        onClick={() => setIndex((current) => (current + 1) % slides.length)}
      >
        <ChevronRight />
      </Button>

      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {slides.map((item, dotIndex) => (
          <button
            key={item.image}
            type="button"
            aria-label={`Go to slide ${dotIndex + 1}`}
            aria-current={dotIndex === index ? "true" : undefined}
            onClick={() => setIndex(dotIndex)}
            className={`h-2.5 rounded-full transition-all ${
              dotIndex === index ? "w-6 bg-white" : "w-2.5 bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
