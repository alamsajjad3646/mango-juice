"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { products } from "@/data/products";

interface FooterProps {
  onSelectFlavor: (index: number) => void;
}

export default function Footer({ onSelectFlavor }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="relative z-20 bg-gray-900 text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 to-pink-500">
                <svg
                  width="18"
                  height="18"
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
                </svg>
              </span>
              <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                Mango Juice
              </span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Future of freshness. Cold-pressed, HPP-protected juices crafted in
              small batches from single-origin harvests with zero shortcuts.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">
                100% Natural
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">
                HPP Fresh
              </span>
            </div>
          </div>

          {/* Column 2: Shop Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400">
              Shop Flavors
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-gray-300">
              {products.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectFlavor(idx)}
                    className="group inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <span
                      className="h-2 w-2 rounded-full transition-transform group-hover:scale-125"
                      style={{ backgroundColor: item.themeColor }}
                    />
                    {item.name}
                    <span className="text-xs text-gray-500">{item.price}</span>
                  </button>
                </li>
              ))}
              <li>
                <a
                  href="#buy-now"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  Variety Packs (Coming Soon)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400">
              Support
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-gray-300">
              <li>
                <a href="#freshness" className="transition-colors hover:text-white">
                  Our HPP Process
                </a>
              </li>
              <li>
                <a href="#buy-now" className="transition-colors hover:text-white">
                  Delivery &amp; Cold Chain
                </a>
              </li>
              <li>
                <a href="#buy-now" className="transition-colors hover:text-white">
                  Satisfaction Guarantee
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@nanobanana.juice"
                  className="transition-colors hover:text-white"
                >
                  hello@nanobanana.juice
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400">
              Stay Fresh
            </h3>
            <p className="mt-5 text-sm text-gray-400">
              Seasonal drops, secret orchard harvests, and 10% off your first
              chilled box.
            </p>
            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <Check className="h-4 w-4 shrink-0" />
                You&apos;re on the list! Watch your inbox.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for newsletter"
                  className="w-full min-w-0 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-orange-400"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-4 py-2.5 text-white transition-transform hover:scale-105 active:scale-95"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Mango Juice Beverage Co. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Cold Pressed Daily</span>
            <span>·</span>
            <span>Zero Preservatives</span>
            <span>·</span>
            <span>100% Pure</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
