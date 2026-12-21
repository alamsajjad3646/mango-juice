"use client";

import React from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Product } from "@/data/products";

interface ProductTextOverlaysProps {
  product: Product;
  progress: MotionValue<number>;
}

export default function ProductTextOverlays({
  product,
  progress,
}: ProductTextOverlaysProps) {
  // Section 1: Opening Hero (0.0 -> 0.19)
  const s1Opacity = useTransform(progress, [0, 0.04, 0.14, 0.2], [1, 1, 1, 0]);
  const s1Y = useTransform(progress, [0, 0.14, 0.2], [0, -10, -48]);
  const s1Scale = useTransform(progress, [0, 0.18], [1, 0.96]);

  // Section 2: Flavor Story Left (0.20 -> 0.44)
  const s2Opacity = useTransform(
    progress,
    [0.2, 0.26, 0.37, 0.44],
    [0, 1, 1, 0]
  );
  const s2Y = useTransform(progress, [0.2, 0.26, 0.37, 0.44], [48, 0, 0, -42]);

  // Section 3: Benefit Story Right (0.46 -> 0.70)
  const s3Opacity = useTransform(
    progress,
    [0.46, 0.52, 0.63, 0.7],
    [0, 1, 1, 0]
  );
  const s3Y = useTransform(progress, [0.46, 0.52, 0.63, 0.7], [48, 0, 0, -42]);

  // Section 4: Climax Statement Bottom (0.73 -> holds visible at 1.0)
  const s4Opacity = useTransform(progress, [0.73, 0.82, 1], [0, 1, 1]);
  const s4Y = useTransform(progress, [0.73, 0.82, 1], [40, 0, 0]);
  const s4Scale = useTransform(progress, [0.73, 0.84], [0.95, 1]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      {/* SECTION 1 — HERO */}
      <motion.div
        style={{ opacity: s1Opacity, y: s1Y, scale: s1Scale }}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
      >
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-orange-200" />
          Cold Pressed · Small Batch
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="text-balance font-extrabold tracking-tight text-white text-5xl sm:text-7xl md:text-8xl lg:text-[7rem] leading-[0.94] drop-shadow-[0_10px_35px_rgba(0,0,0,0.45)]"
        >
          {product.section1.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 text-xl sm:text-3xl md:text-4xl font-light tracking-wide text-white/95 drop-shadow-[0_4px_18px_rgba(0,0,0,0.42)]"
        >
          {product.section1.subtitle}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
        >
          {product.features.map((feat) => (
            <span
              key={feat}
              className="rounded-full border border-white/25 bg-black/20 px-4 py-1.5 text-xs sm:text-sm font-medium text-white/95 backdrop-blur-md"
            >
              {feat}
            </span>
          ))}
        </motion.div>
      </motion.div>

      {/* SECTION 2 — LEFT EDITORIAL CALLOUT */}
      <motion.div
        style={{ opacity: s2Opacity, y: s2Y }}
        className="absolute inset-x-0 px-6 sm:px-12 lg:px-20 flex items-center justify-start"
      >
        <div className="max-w-xl rounded-3xl border border-white/20 bg-black/25 p-7 sm:p-10 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-orange-200">
            01 · Harvest
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.02] tracking-tight text-white">
            {product.section2.title}
          </h2>
          <p className="mt-4 text-base sm:text-xl font-light leading-relaxed text-white/90">
            {product.section2.subtitle}
          </p>
        </div>
      </motion.div>

      {/* SECTION 3 — RIGHT EDITORIAL CALLOUT */}
      <motion.div
        style={{ opacity: s3Opacity, y: s3Y }}
        className="absolute inset-x-0 px-6 sm:px-12 lg:px-20 flex items-center justify-end"
      >
        <div className="max-w-xl rounded-3xl border border-white/20 bg-black/25 p-7 sm:p-10 text-left sm:text-right backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-orange-200">
            02 · Vitality
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.02] tracking-tight text-white">
            {product.section3.title}
          </h2>
          <p className="mt-4 text-base sm:text-xl font-light leading-relaxed text-white/90">
            {product.section3.subtitle}
          </p>
        </div>
      </motion.div>

      {/* SECTION 4 — CLIMAX BOTTOM HEADLINE */}
      <motion.div
        style={{ opacity: s4Opacity, y: s4Y, scale: s4Scale }}
        className="absolute inset-x-0 bottom-44 sm:bottom-48 px-6 flex flex-col items-center text-center"
      >
        <div className="rounded-full border border-white/25 bg-black/30 px-6 py-2.5 backdrop-blur-md shadow-2xl">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
            {product.section4.title}
          </h2>
        </div>
        {product.section4.subtitle && (
          <p className="mt-3 max-w-xl text-base sm:text-lg text-white/90">
            {product.section4.subtitle}
          </p>
        )}
      </motion.div>
    </div>
  );
}
