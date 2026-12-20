"use client";

import { motion, useReducedMotion } from "framer-motion";

import SectionHeading from "./SectionHeading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const steps = [
  {
    title: "Browse and search",
    description: "Explore fresh groceries and find exactly what you need.",
  },
  {
    title: "Add to cart",
    description: "Pick your favourites and choose the quantity you want.",
  },
  {
    title: "Pay securely",
    description: "Cash on Delivery or card — checkout is quick and safe.",
  },
  {
    title: "Get delivery at your door",
    description: "We bring your order fresh and right on time.",
  },
];

export default function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduceMotion ? 0 : 0.6 }}
      className="mx-auto w-full max-w-7xl px-4 py-16 md:py-24"
    >
      <SectionHeading
        eyebrow="Simple steps"
        title="How It Works"
        subtitle="From browsing to doorstep in four easy steps."
      />

      <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="pointer-events-none absolute top-6 right-0 left-0 hidden h-px bg-border lg:block" />

        {steps.map((step, index) => (
          <motion.div
            key={step.title}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              delay: reduceMotion ? 0 : index * 0.15,
            }}
            className="group relative flex flex-col items-start gap-4 lg:items-center"
          >
            <span className="relative z-10 flex size-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none">
              {index + 1}
            </span>

            <Card className="w-full rounded-2xl border border-border border-t-2 border-t-transparent bg-white shadow-sm transition-colors duration-200 group-hover:border-t-primary motion-reduce:transition-none">
              <CardHeader>
                <CardTitle className="text-base">{step.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {step.description}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
