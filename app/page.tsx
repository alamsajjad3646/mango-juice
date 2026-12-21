"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  ShieldCheck,
  Truck,
  Sparkles,
  Droplets,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Snowflake,
} from "lucide-react";
import { products } from "@/data/products";
import Navbar from "@/components/Navbar";
import ProductBottleScroll from "@/components/ProductBottleScroll";
import Footer from "@/components/Footer";

function parsePriceValue(priceStr: string): number {
  const digits = priceStr.replace(/[^\d]/g, "");
  return Number.parseInt(digits, 10) || 0;
}

export default function HomePage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const product = products[currentIndex];
  const nextIndex = (currentIndex + 1) % products.length;
  const nextProduct = products[nextIndex];
  const unitPrice = parsePriceValue(product.buyNowSection.price);
  const totalPrice = unitPrice * quantity;

  // Keep global CSS variables in sync with active flavor gradient
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--product-gradient",
      product.gradient
    );
    document.documentElement.style.setProperty(
      "--product-theme",
      product.themeColor
    );
  }, [product]);

  // Reset scroll to top and reset quantity when flavor changes
  useEffect(() => {
    window.scrollTo(0, 0);
    setQuantity(1);
    setJustAdded(false);
  }, [currentIndex]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % products.length);
  }, []);

  const handleSelectFlavor = useCallback((idx: number) => {
    setCurrentIndex(idx);
  }, []);

  // Keyboard arrow navigation between flavors
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext]);

  const handleOrderClick = () => {
    const el = document.getElementById("buy-now");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBrandClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddToCart = () => {
    setCartCount((prev) => prev + quantity);
    setJustAdded(true);
    setToastMessage(
      `Added ${quantity} × ${product.name} (₹${totalPrice}) to your chilled box`
    );

    window.setTimeout(() => {
      setJustAdded(false);
    }, 1800);
    window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  return (
    <div
      className="relative min-h-screen w-full text-white transition-colors duration-700"
      style={{ background: product.gradient }}
    >
      <Navbar
        cartCount={cartCount}
        onOrderClick={handleOrderClick}
        onBrandClick={handleBrandClick}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            transition={{ duration: 0.3 }}
            className="fixed top-24 right-5 z-[60] flex max-w-sm items-center gap-3 rounded-2xl border border-white/25 bg-gray-900/90 px-5 py-3.5 text-sm font-medium text-white shadow-2xl backdrop-blur-xl"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <Check className="h-4 w-4" />
            </span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Left / Right Flavor Switcher Arrows */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous flavor"
        className="fixed left-3 sm:left-5 top-1/2 z-40 -translate-y-1/2 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/40 bg-transparent text-white transition-all duration-300 hover:scale-110 hover:bg-white/15 hover:border-white focus:outline-none"
      >
        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next flavor"
        className="fixed right-3 sm:right-5 top-1/2 z-40 -translate-y-1/2 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/40 bg-transparent text-white transition-all duration-300 hover:scale-110 hover:bg-white/15 hover:border-white focus:outline-none"
      >
        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]" />
      </button>

      {/* Fixed Bottom-Center Flavor Pill Switcher */}
      <nav
        aria-label="Flavor switcher"
        className="fixed bottom-5 sm:bottom-6 left-1/2 z-40 -translate-x-1/2 flex items-center gap-1 rounded-full border border-white/25 bg-black/40 p-1.5 backdrop-blur-xl shadow-[0_16px_45px_rgba(0,0,0,0.35)]"
      >
        {products.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectFlavor(idx)}
              className={`relative rounded-full px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-300 focus:outline-none ${
                isActive ? "text-gray-900" : "text-white/80 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeFlavorPill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white shadow-md"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: isActive ? item.themeColor : item.themeColor,
                    boxShadow: isActive ? `0 0 8px ${item.themeColor}` : "none",
                  }}
                />
                <span className="hidden sm:inline">{item.name}</span>
                <span className="sm:hidden">
                  {item.id === "mango"
                    ? "Mango"
                    : item.id === "chocolate"
                    ? "Cocoa"
                    : "Ruby"}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* Main Animated Flavor Experience */}
      <AnimatePresence mode="wait">
        <motion.main
          key={product.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 1. 500vh STICKY CANVAS SCROLLYTELLING ENGINE */}
          <ProductBottleScroll product={product} />

          {/* 2. PRODUCT DETAILS SECTION */}
          <section
            id="details"
            className="relative overflow-hidden py-24 sm:py-32 px-6 sm:px-10 lg:px-12"
            style={{
              background: `linear-gradient(180deg, ${
                product.canvasBgColor ?? product.themeColor
              } 0%, ${product.accentDark ?? "#1F1410"} 100%)`,
            }}
          >
            {/* Subtle ambient glow */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
              style={{ backgroundColor: product.themeColor }}
            />

            <div className="relative mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Visual Column */}
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <div className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-black/20 p-2 shadow-[0_32px_80px_rgba(0,0,0,0.4)] backdrop-blur-sm">
                  {product.detailsImage ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem]">
                      <img
                        src={product.detailsImage}
                        alt={product.detailsSection.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <span className="rounded-full border border-white/30 bg-black/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-md">
                          {product.name}
                        </span>
                        <span className="rounded-full border border-white/30 bg-white/90 px-3.5 py-1 text-xs font-bold text-gray-900">
                          {product.price}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden rounded-[1.5rem] p-10 text-center"
                      style={{ background: product.gradient }}
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.28),transparent_55%)]" />
                      <Sparkles className="relative h-12 w-12 text-white/90 mb-4" />
                      <h3 className="relative text-3xl font-extrabold tracking-tight text-white">
                        {product.name}
                      </h3>
                      <p className="relative mt-2 max-w-xs text-sm text-white/85">
                        {product.description}
                      </p>
                      <span className="relative mt-6 rounded-full border border-white/30 bg-black/25 px-4 py-1.5 text-xs font-semibold tracking-wider text-white/90 backdrop-blur-md">
                        {product.detailsSection.imageAlt}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Copy & Stats Column */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.75,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="lg:col-span-6 space-y-7"
              >
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.26em] text-white/95 backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5" />
                    Single-Origin Craft
                  </span>
                  <h2 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.03] text-white">
                    {product.detailsSection.title}
                  </h2>
                  <p className="mt-5 text-base sm:text-lg leading-relaxed text-white/88 font-light">
                    {product.detailsSection.description}
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
                  {product.stats.map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
                      className="rounded-2xl border border-white/20 bg-white/10 p-4 sm:p-5 text-center backdrop-blur-md transition-colors hover:bg-white/15"
                    >
                      <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                        {stat.val}
                      </div>
                      <div className="mt-1 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
                        {stat.label}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {product.features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-xs sm:text-sm font-medium text-white/95 backdrop-blur-sm"
                    >
                      <Check className="h-3.5 w-3.5 text-orange-200" />
                      {feat}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>

          {/* 3. FRESHNESS / FARM-TO-BOTTLE SECTION */}
          <section
            id="freshness"
            className="relative overflow-hidden py-24 sm:py-32 px-6 sm:px-10 lg:px-12"
            style={{
              backgroundColor: product.accentDark ?? "#1A120E",
            }}
          >
            {/* Optional extracted sunburst backdrop for Mango */}
            {product.backdropImage && (
              <div className="pointer-events-none absolute inset-0">
                <img
                  src={product.backdropImage}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover opacity-25 mix-blend-screen"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/55" />
              </div>
            )}

            <div className="relative mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto max-w-3xl text-center"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.26em] text-white/90 backdrop-blur-md">
                  <Droplets className="h-3.5 w-3.5" />
                  Cold Chain Transparency
                </span>
                <h2 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
                  {product.freshnessSection.title}
                </h2>
                <p className="mt-6 text-base sm:text-xl font-light leading-relaxed text-white/85">
                  {product.freshnessSection.description}
                </p>
              </motion.div>

              <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    icon: Leaf,
                    step: "01",
                    title: "Peak Harvest",
                    desc: "Hand-selected at optimal ripeness from partner orchards and delivered chilled within hours.",
                  },
                  {
                    icon: Snowflake,
                    step: "02",
                    title: "Zero-Heat Pressing",
                    desc: "Gentle hydraulic extraction preserves natural aromatics, live enzymes, and bright color.",
                  },
                  {
                    icon: ShieldCheck,
                    step: "03",
                    title: "HPP Protected",
                    desc: "High Pressure Processing locks in farm-fresh safety and vibrant taste with zero preservatives.",
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.step}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.65, delay: i * 0.1 }}
                      className="group rounded-3xl border border-white/15 bg-black/25 p-7 sm:p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-black/35"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white transition-transform duration-300 group-hover:scale-110">
                          <Icon className="h-6 w-6" />
                        </span>
                        <span className="text-sm font-bold tracking-[0.2em] text-white/40">
                          {card.step}
                        </span>
                      </div>
                      <h3 className="mt-6 text-xl font-bold text-white">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/78">
                        {card.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. BUY NOW / COMMERCE SECTION */}
          <section
            id="buy-now"
            className="relative overflow-hidden py-24 sm:py-32 px-6 sm:px-10 lg:px-12"
            style={{ background: product.gradient }}
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.22),transparent_60%)]" />

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto max-w-5xl rounded-[2.25rem] border border-white/25 bg-gray-950/75 p-7 sm:p-12 lg:p-14 shadow-[0_32px_90px_rgba(0,0,0,0.42)] backdrop-blur-2xl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left Info */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-300">
                      Ready to Sip · Fresh Batch
                    </span>
                    <h2 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                      {product.name}
                    </h2>
                    <p className="mt-2 text-base sm:text-lg text-white/75">
                      {product.description}
                    </p>
                  </div>

                  {/* Processing Badges */}
                  <div className="flex flex-wrap gap-2">
                    {product.buyNowSection.processingParams.map((param) => (
                      <span
                        key={param}
                        className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white"
                      >
                        {param}
                      </span>
                    ))}
                  </div>

                  {/* Delivery & Return Promises */}
                  <div className="space-y-3.5 pt-2">
                    <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <Truck className="mt-0.5 h-5 w-5 shrink-0 text-orange-300" />
                      <p className="text-sm leading-relaxed text-white/85">
                        {product.buyNowSection.deliveryPromise}
                      </p>
                    </div>
                    <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                      <p className="text-sm leading-relaxed text-white/85">
                        {product.buyNowSection.returnPolicy}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Checkout Panel */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-7 space-y-6">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                          ₹{totalPrice}
                        </span>
                        <span className="ml-2 block text-xs uppercase tracking-widest text-white/60 mt-1">
                          {product.buyNowSection.unit}
                          {quantity > 1 ? ` × ${quantity}` : ""}
                        </span>
                      </div>
                      <span
                        className="h-3.5 w-3.5 rounded-full shadow-lg"
                        style={{
                          backgroundColor: product.themeColor,
                          boxShadow: `0 0 18px ${product.themeColor}`,
                        }}
                      />
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/30 px-4 py-2.5">
                      <span className="text-sm font-medium text-white/80">
                        Quantity
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-base font-bold text-white">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(12, q + 1))}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-6 py-4 text-base font-bold transition-all duration-300 active:scale-[0.98] ${
                        justAdded
                          ? "bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.5)]"
                          : "bg-gradient-to-r from-orange-400 via-amber-500 to-pink-500 text-white shadow-[0_12px_35px_rgba(249,115,22,0.45)] hover:shadow-[0_16px_45px_rgba(249,115,22,0.65)] hover:scale-[1.02]"
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-5 w-5" />
                          Added to Chilled Box
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-5 w-5" />
                          Add to Cart · ₹{totalPrice}
                        </>
                      )}
                    </button>

                    <p className="text-center text-xs text-white/55">
                      Insulated eco-cooler delivery · Zero added sugar
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* 5. SLANTED-EDGE NEXT FLAVOR CTA */}
          <section className="relative bg-gray-900 pt-10 pb-20 sm:pb-24 px-6 sm:px-10">
            <div className="mx-auto max-w-6xl">
              <motion.button
                type="button"
                onClick={handleNext}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="group relative block w-full overflow-hidden text-left focus:outline-none"
                style={{
                  clipPath: "polygon(0 12%, 100% 0%, 100% 88%, 0% 100%)",
                  background: nextProduct.gradient,
                }}
              >
                <div className="pointer-events-none absolute inset-0 bg-black/10 transition-opacity duration-500 group-hover:opacity-0" />
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl transition-transform duration-700 group-hover:scale-125" />

                <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 px-8 py-20 sm:px-16 sm:py-24">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/85">
                      Continue the journey · Next Flavor
                    </span>
                    <h3 className="mt-2 text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
                      {nextProduct.name}
                    </h3>
                    <p className="mt-2 text-base sm:text-xl font-light text-white/90">
                      {nextProduct.subName} — {nextProduct.price}
                    </p>
                  </div>
                  <span className="inline-flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:translate-x-2 group-hover:bg-white group-hover:text-gray-900">
                    <ArrowRight className="h-7 w-7 sm:h-9 sm:w-9" />
                  </span>
                </div>
              </motion.button>
            </div>
          </section>
        </motion.main>
      </AnimatePresence>

      <Footer onSelectFlavor={handleSelectFlavor} />
    </div>
  );
}
