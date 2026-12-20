"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Leaf,
  ShieldCheck,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";

import SectionHeading from "./SectionHeading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const reasons: Array<{
  title: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    title: "Fresh and Quality Products",
    description: "Hand-picked produce delivered at its freshest.",
    icon: Leaf,
  },
  {
    title: "Affordable Prices",
    description: "Everyday low prices on all your essentials.",
    icon: Tag,
  },
  {
    title: "Fast Home Delivery",
    description: "Your groceries arrive at your door right on time.",
    icon: Truck,
  },
  {
    title: "Secure Payment System",
    description: "Pay safely with trusted, encrypted checkout.",
    icon: ShieldCheck,
  },
];

export default function WhyChoose() {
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
        eyebrow="Our promise"
        title="Why Choose GreenBasket?"
        subtitle="Quality, value, and care in every order."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((reason, index) => {
          const Icon = reason.icon;
          return (
            <motion.div
              key={reason.title}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : index * 0.1,
              }}
              whileHover={reduceMotion ? undefined : { y: -6 }}
              className="group h-full"
            >
              <Card className="h-full rounded-2xl border border-border bg-white shadow-sm transition-shadow duration-200 group-hover:shadow-lg motion-reduce:transition-none">
                <CardHeader>
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-white motion-reduce:transition-none">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <CardTitle className="mt-2 text-base">
                    {reason.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {reason.description}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
