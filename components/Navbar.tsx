"use client";

import React, { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOrderClick: () => void;
  onBrandClick: () => void;
}

export default function Navbar({
  cartCount,
  onOrderClick,
  onBrandClick,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-white/10 bg-black/35 py-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.18)]"
          : "border-b border-transparent bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={onBrandClick}
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Mango Juice home"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 via-amber-500 to-pink-500 shadow-[0_0_24px_rgba(251,146,60,0.45)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            {/* Abstract Lightning / Banana SVG */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M17.5 3.5L8.2 14.3H14.2L10.8 24.5L21.5 12.1H15.3L17.5 3.5Z"
                fill="white"
                stroke="white"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M6.2 7.5C4.5 11.4 4.8 16.4 7.7 20.1"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="bg-gradient-to-r from-orange-200 via-amber-300 to-orange-400 bg-clip-text text-xl sm:text-2xl font-extrabold tracking-tight text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)]">
            Mango Juice
          </span>
        </button>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/85">
          <a
            href="#details"
            className="transition-colors hover:text-white"
          >
            Craft
          </a>
          <a
            href="#freshness"
            className="transition-colors hover:text-white"
          >
            Process
          </a>
          <a
            href="#buy-now"
            className="transition-colors hover:text-white"
          >
            Shop
          </a>
        </nav>

        {/* Order Now CTA */}
        <button
          type="button"
          onClick={onOrderClick}
          className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-5 py-2.5 text-sm font-bold text-gray-900 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_28px_rgba(251,146,60,0.75)] focus:outline-none"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-orange-400 to-pink-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <ShoppingBag className="relative z-10 h-4 w-4 transition-colors duration-300 group-hover:text-white" />
          <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
            Order Now
          </span>
          {cartCount > 0 && (
            <span className="relative z-10 ml-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-bold text-white transition-colors duration-300 group-hover:bg-white group-hover:text-orange-600">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
