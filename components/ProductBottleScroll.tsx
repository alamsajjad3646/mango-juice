"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Product } from "@/data/products";
import ProductTextOverlays from "./ProductTextOverlays";

interface ProductBottleScrollProps {
  product: Product;
}

type PlaybackStatus = "idle" | "playing" | "complete";

const DEFAULT_FRAME_COUNT = 120;
const PLAYBACK_DURATION_MS = 4200; // Smooth ~4.2s full sequence playback

export default function ProductBottleScroll({
  product,
}: ProductBottleScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const currentFrameRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const playbackRafRef = useRef<number | null>(null);
  const fallbackModeRef = useRef<boolean>(false);
  const statusRef = useRef<PlaybackStatus>("idle");
  const directionRef = useRef<"forward" | "reverse" | null>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [hasFirstFrame, setHasFirstFrame] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>("idle");

  const frameCount = product.frameCount ?? DEFAULT_FRAME_COUNT;
  const frameExt = product.frameExtension ?? "webp";

  // Single continuous progress value (0 -> 1) driving both canvas and text overlays
  const animProgress = useMotionValue(0);
  const progressBarScaleX = useTransform(animProgress, [0, 1], [0, 1]);

  const setStatus = useCallback((next: PlaybackStatus) => {
    statusRef.current = next;
    setPlaybackStatus(next);
  }, []);

  const drawFallbackScene = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      progress: number
    ) => {
      const cx = width / 2;
      const cy = height / 2;

      // Ambient studio background
      const bgGrad = ctx.createRadialGradient(
        cx,
        cy * 0.9,
        Math.min(width, height) * 0.05,
        cx,
        cy,
        Math.max(width, height) * 0.72
      );
      bgGrad.addColorStop(0, product.themeColor);
      bgGrad.addColorStop(1, product.canvasBgColor ?? "#2A1B16");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Orbiting stylized droplets reacting to scroll
      const orbCount = 22;
      const orbitRadius = Math.min(width, height) * (0.24 + progress * 0.14);
      for (let i = 0; i < orbCount; i++) {
        const angle = (i / orbCount) * Math.PI * 2 + progress * Math.PI * 1.4;
        const wobble = Math.sin(i * 2.3 + progress * 6) * 28;
        const rx = cx + Math.cos(angle) * (orbitRadius + wobble);
        const ry = cy + Math.sin(angle) * (orbitRadius * 0.62 + wobble * 0.5);
        const size = 6 + ((i * 7) % 18) + Math.sin(progress * Math.PI) * 5;

        ctx.beginPath();
        ctx.arc(rx, ry, size, 0, Math.PI * 2);
        const orbGrad = ctx.createRadialGradient(
          rx - size * 0.3,
          ry - size * 0.3,
          size * 0.1,
          rx,
          ry,
          size
        );
        orbGrad.addColorStop(0, "rgba(255,255,255,0.65)");
        orbGrad.addColorStop(0.5, "rgba(255,255,255,0.18)");
        orbGrad.addColorStop(1, "rgba(255,255,255,0.03)");
        ctx.fillStyle = orbGrad;
        ctx.fill();
      }

      // Soft pulsing halo behind bottle silhouette
      const haloRadius = Math.min(width, height) * (0.28 + Math.sin(progress * Math.PI) * 0.06);
      const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, haloRadius);
      halo.addColorStop(0, "rgba(255,255,255,0.34)");
      halo.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // Stylized cold-pressed bottle silhouette
      ctx.save();
      const tilt = Math.sin(progress * Math.PI * 2) * 0.045;
      const scale = 0.92 + Math.sin(progress * Math.PI) * 0.1;
      ctx.translate(cx, cy + 12);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);

      const bottleW = Math.min(width * 0.24, 175);
      const bottleH = bottleW * 2.18;
      const bx = -bottleW / 2;
      const by = -bottleH / 2;

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(0, bottleH / 2 + 26, bottleW * 0.58, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cap
      const capW = bottleW * 0.56;
      const capH = bottleH * 0.1;
      ctx.fillStyle = "#F9FAFB";
      ctx.beginPath();
      ctx.roundRect(-capW / 2, by - capH * 0.72, capW, capH, 10);
      ctx.fill();

      // Bottle body
      const bodyGrad = ctx.createLinearGradient(bx, by, bx + bottleW, by);
      bodyGrad.addColorStop(0, "rgba(255,255,255,0.35)");
      bodyGrad.addColorStop(0.25, product.themeColor);
      bodyGrad.addColorStop(0.75, product.canvasBgColor ?? product.themeColor);
      bodyGrad.addColorStop(1, "rgba(0,0,0,0.28)");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(bx, by + 6, bottleW, bottleH - 12, [40, 40, 26, 26]);
      ctx.fill();

      // Glass highlight stripe
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.roundRect(bx + bottleW * 0.12, by + 26, bottleW * 0.12, bottleH - 60, 12);
      ctx.fill();

      // Minimal dark circular label
      const labelR = bottleW * 0.31;
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(0, -bottleH * 0.08, labelR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${Math.max(12, Math.round(labelR * 0.34))}px Outfit, system-ui, sans-serif`;
      ctx.fillText("NANO", 0, -bottleH * 0.08 - labelR * 0.18);
      ctx.font = `400 ${Math.max(10, Math.round(labelR * 0.24))}px Outfit, system-ui, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.fillText("BANANA", 0, -bottleH * 0.08 + labelR * 0.18);

      // Flavor title on lower bottle
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = `700 ${Math.max(13, Math.round(bottleW * 0.12))}px Outfit, system-ui, sans-serif`;
      const words = product.name.split(" ");
      words.forEach((word, idx) => {
        ctx.fillText(word, 0, bottleH * 0.16 + idx * (bottleW * 0.14));
      });

      ctx.restore();
    },
    [product]
  );

  const findNearestLoadedFrame = useCallback(
    (targetIndex: number): HTMLImageElement | null => {
      if (loadedRef.current[targetIndex] && imagesRef.current[targetIndex]) {
        return imagesRef.current[targetIndex];
      }
      for (let offset = 1; offset < frameCount; offset++) {
        const lower = targetIndex - offset;
        if (lower >= 0 && loadedRef.current[lower] && imagesRef.current[lower]) {
          return imagesRef.current[lower];
        }
        const upper = targetIndex + offset;
        if (
          upper < frameCount &&
          loadedRef.current[upper] &&
          imagesRef.current[upper]
        ) {
          return imagesRef.current[upper];
        }
      }
      return null;
    },
    [frameCount]
  );

  const renderFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width === 0 || height === 0) return;

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (fallbackModeRef.current) {
        const progress = frameCount > 1 ? frameIndex / (frameCount - 1) : 0;
        drawFallbackScene(ctx, width, height, progress);
        return;
      }

      const img = findNearestLoadedFrame(frameIndex);
      if (!img || img.naturalWidth === 0) {
        const progress = frameCount > 1 ? frameIndex / (frameCount - 1) : 0;
        drawFallbackScene(ctx, width, height, progress);
        return;
      }

      // Full-bleed edge-to-edge "cover" draw — fills 100% width and height with zero blur bars
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = width / height;

      let drawW = width;
      let drawH = height;
      if (canvasAspect > imgAspect) {
        drawW = width;
        drawH = width / imgAspect;
      } else {
        drawH = height;
        drawW = height * imgAspect;
      }
      const dx = (width - drawW) / 2;
      const dy = (height - drawH) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, drawW, drawH);
    },
    [drawFallbackScene, findNearestLoadedFrame, frameCount]
  );

  // Preload sequence images for the current product
  useEffect(() => {
    let cancelled = false;
    imagesRef.current = new Array(frameCount).fill(null);
    loadedRef.current = new Array(frameCount).fill(false);
    fallbackModeRef.current = false;
    currentFrameRef.current = 0;
    directionRef.current = null;

    setLoadProgress(0);
    setHasFirstFrame(false);
    setIsFallback(false);
    setStatus("idle");
    animProgress.set(0);

    let loadedCount = 0;
    let errorCount = 0;

    const scheduleRender = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        renderFrame(currentFrameRef.current);
      });
    };

    // Priority queue: frame 0 first, then coarse stride for instant scrubbing, then fill-in
    const priorityOrder: number[] = [0];
    const seen = new Set<number>([0]);
    for (const step of [8, 4, 2, 1]) {
      for (let i = 0; i < frameCount; i += step) {
        if (!seen.has(i)) {
          priorityOrder.push(i);
          seen.add(i);
        }
      }
    }
    if (!seen.has(frameCount - 1)) {
      priorityOrder.push(frameCount - 1);
    }

    const loadIndex = (index: number) => {
      const img = new Image();
      img.decoding = "async";
      img.src = `${product.folderPath}/${index + 1}.${frameExt}`;

      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[index] = img;
        loadedRef.current[index] = true;
        loadedCount += 1;
        setLoadProgress(Math.round((loadedCount / frameCount) * 100));

        if (index === 0 || loadedCount === 1) {
          setHasFirstFrame(true);
          scheduleRender();
        } else if (index === currentFrameRef.current) {
          scheduleRender();
        }
      };

      img.onerror = () => {
        if (cancelled) return;
        errorCount += 1;
        // If initial probe frames are missing, cleanly engage stylized fallback canvas
        if (loadedCount === 0 && errorCount >= 3) {
          fallbackModeRef.current = true;
          setIsFallback(true);
          setHasFirstFrame(true);
          setLoadProgress(100);
          scheduleRender();
        }
      };
    };

    // Kick off first frame and keyframe batch immediately, then rest shortly after
    const firstBatch = priorityOrder.slice(0, 14);
    const remaining = priorityOrder.slice(14);
    firstBatch.forEach(loadIndex);

    const timer = window.setTimeout(() => {
      if (!cancelled && !fallbackModeRef.current) {
        remaining.forEach(loadIndex);
      }
    }, 20);

    // Draw initial backdrop immediately so stage is never blank
    scheduleRender();

    const handleResize = () => {
      scheduleRender();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (playbackRafRef.current !== null) {
        cancelAnimationFrame(playbackRafRef.current);
        playbackRafRef.current = null;
      }
    };
  }, [product.folderPath, frameCount, frameExt, renderFrame, animProgress, setStatus]);

  // Play animation sequence smoothly forward (0 -> 1) or reverse (1 -> 0)
  const playSequence = useCallback(
    (direction: "forward" | "reverse") => {
      if (statusRef.current === "playing" && directionRef.current === direction) {
        return;
      }

      const target = direction === "forward" ? 1 : 0;
      const startProgress = animProgress.get();

      if (direction === "forward" && startProgress >= 1) {
        setStatus("complete");
        return;
      }
      if (direction === "reverse" && startProgress <= 0) {
        setStatus("idle");
        return;
      }

      if (playbackRafRef.current !== null) {
        cancelAnimationFrame(playbackRafRef.current);
        playbackRafRef.current = null;
      }

      const distance = Math.abs(target - startProgress);
      const duration = Math.max(120, distance * PLAYBACK_DURATION_MS);

      directionRef.current = direction;
      setStatus("playing");

      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const progress = startProgress + (target - startProgress) * t;
        const clamped = Math.min(1, Math.max(0, progress));
        const frameIndex = Math.min(
          frameCount - 1,
          Math.max(0, Math.round(clamped * (frameCount - 1)))
        );

        animProgress.set(clamped);

        if (frameIndex !== currentFrameRef.current || fallbackModeRef.current) {
          currentFrameRef.current = frameIndex;
          renderFrame(frameIndex);
        }

        if (t < 1) {
          playbackRafRef.current = requestAnimationFrame(tick);
        } else {
          playbackRafRef.current = null;
          directionRef.current = null;
          const finalFrame = direction === "forward" ? frameCount - 1 : 0;
          currentFrameRef.current = finalFrame;
          animProgress.set(target);
          renderFrame(finalFrame);
          setStatus(direction === "forward" ? "complete" : "idle");
        }
      };

      playbackRafRef.current = requestAnimationFrame(tick);
    },
    [animProgress, frameCount, renderFrame, setStatus]
  );

  const scrollToDetails = useCallback(() => {
    const detailsEl = document.getElementById("details");
    if (detailsEl) {
      detailsEl.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleDownAction = useCallback(() => {
    if (statusRef.current === "idle") {
      playSequence("forward");
    } else if (statusRef.current === "complete") {
      scrollToDetails();
    }
  }, [scrollToDetails, playSequence]);

  // Automatically animate forward on scroll down and reverse on scroll up while at the hero
  useEffect(() => {
    const handleScrollDirection = (
      direction: "forward" | "reverse",
      preventDefault: () => void
    ) => {
      if (window.scrollY > 40) return;

      if (direction === "forward") {
        if (statusRef.current === "idle") {
          preventDefault();
          playSequence("forward");
        } else if (statusRef.current === "playing") {
          preventDefault();
          if (directionRef.current === "reverse") {
            playSequence("forward");
          }
        }
        // When "complete", allow normal downward scroll to the next section
      } else {
        if (statusRef.current === "complete") {
          preventDefault();
          playSequence("reverse");
        } else if (statusRef.current === "playing") {
          preventDefault();
          if (directionRef.current === "forward") {
            playSequence("reverse");
          }
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      handleScrollDirection(e.deltaY > 0 ? "forward" : "reverse", () =>
        e.preventDefault()
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;

      if (e.key === "ArrowDown") {
        handleScrollDirection("forward", () => e.preventDefault());
      } else if (e.key === "ArrowUp") {
        handleScrollDirection("reverse", () => e.preventDefault());
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };
    const handleTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length === 0) return;
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(deltaY) < 28) return;
      handleScrollDirection(deltaY > 0 ? "forward" : "reverse", () => {});
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [playSequence]);

  return (
    <section
      ref={containerRef}
      aria-label={`${product.name} interactive showcase`}
      className="relative h-screen w-full overflow-hidden"
    >
      <div
        className="relative h-full w-full overflow-hidden"
        style={{ backgroundColor: product.canvasBgColor ?? product.themeColor }}
      >
        {/* Main HTML5 Sequence Canvas (100% full width edge-to-edge) */}
        <canvas
          ref={canvasRef}
          className="h-full w-full block"
          aria-hidden="true"
        />

        {/* Autoplay-synchronized Text Overlays */}
        <ProductTextOverlays product={product} progress={animProgress} />

        {/* Subtle frame-loading indicator (fades once ready) */}
        {!hasFirstFrame && (
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/25 backdrop-blur-sm">
            <div className="h-12 w-12 animate-spin rounded-full border-2 border-white/25 border-t-white" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-white/90">
              Pouring Freshness · {loadProgress}%
            </p>
          </div>
        )}

        {/* Tiny unobtrusive indicator if flavor uses studio fallback preview */}
        {isFallback && playbackStatus === "idle" && (
          <div className="pointer-events-none absolute top-24 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-black/35 px-4 py-1.5 text-[11px] font-medium tracking-wider text-white/85 backdrop-blur-md">
            Drop frames into{" "}
            <code className="font-mono text-white">
              public{product.folderPath}/1.webp–{frameCount}.webp
            </code>
          </div>
        )}

        {/* Interactive Down Trigger / Post-Playback Controls */}
        <div className="absolute bottom-24 sm:bottom-28 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2.5">
          {playbackStatus === "idle" && hasFirstFrame && (
            <motion.button
              type="button"
              onClick={handleDownAction}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              aria-label="Play hero pour animation"
              className="group flex flex-col items-center gap-2 text-white focus:outline-none"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] drop-shadow transition-opacity group-hover:opacity-100 opacity-90">
                Play sequence
              </span>
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-black/25 backdrop-blur-md shadow-[0_0_26px_rgba(255,255,255,0.25)] transition-all duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-gray-900 group-hover:shadow-[0_0_32px_rgba(255,255,255,0.55)]"
              >
                <ChevronDown className="h-5 w-5" />
              </motion.span>
            </motion.button>
          )}

          {playbackStatus === "playing" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-white/90 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-200" />
              Pouring
            </motion.div>
          )}

          {playbackStatus === "complete" && (
            <motion.button
              type="button"
              onClick={handleDownAction}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              aria-label="Scroll to product details"
              className="group inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-[0.22em] text-gray-900 shadow-lg transition-all hover:scale-105 hover:bg-orange-50 focus:outline-none"
            >
              Explore
              <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </motion.button>
          )}
        </div>

        {/* Razor-thin progress bar at bottom edge of hero stage */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/15">
          <motion.div
            style={{ scaleX: progressBarScaleX, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-gradient-to-r from-white/70 via-white to-orange-200"
          />
        </div>
      </div>
    </section>
  );
}
