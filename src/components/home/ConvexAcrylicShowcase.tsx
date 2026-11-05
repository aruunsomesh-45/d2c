"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Eye, Shield, Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface ConvexOption {
  id: string;
  code: string;
  label: string;
  name: string;
  size: string;
  price: string;
  compareAt: string;
  image: string;
  desc: string;
  handle: string;
  variantId: string;
}

export function ConvexAcrylicShowcase() {
  const { addToCart, openCart } = useCart();
  const [activeConvexIdx, setActiveConvexIdx] = useState(0);
  const [activeTvIdx, setActiveTvIdx] = useState(0);
  const [addedItem, setAddedItem] = useState<string | null>(null);

  const convexOptions: ConvexOption[] = [
    {
      id: "convex-18",
      code: "01",
      label: "STATIC",
      name: "18\" Studio Convex Dome",
      size: "18-inch (45cm) Wide-Angle",
      price: "1999",
      compareAt: "2999",
      image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
      desc: "Distorts space into a cinematic 180° wide-angle hemisphere. Engineered with matte black impact casing and 360° ball swivel mount.",
      handle: "convex-mirror",
      variantId: "gid://shopify/ProductVariant/51037139435777",
    },
    {
      id: "convex-24",
      code: "02",
      label: "RELAY",
      name: "24\" Panoramic Corridor Lens",
      size: "24-inch (60cm) Panoramic",
      price: "2999",
      compareAt: "3999",
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
      desc: "Super-wide selfie perspective for cafes, creative studios, and entryway focal walls. Shatterproof optical polycarbonate.",
      handle: "convex-mirror",
      variantId: "gid://shopify/ProductVariant/51037139435778",
    },
    {
      id: "convex-36",
      code: "03",
      label: "KINETIC",
      name: "36\" Architectural Statement Dome",
      size: "36-inch (90cm) Massive Dome",
      price: "4499",
      compareAt: "5999",
      image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80",
      desc: "The monumental ceiling and gallery edition. Reflects entire rooms into an immersive, spherical modernist globe.",
      handle: "convex-mirror",
      variantId: "gid://shopify/ProductVariant/51037139435778",
    },
  ];

  const acrylicStack = [
    {
      id: "tv-1",
      code: "ACT-01",
      title: "Liquid Amoeba Contour",
      series: "Fluid Organic Series",
      spec: "4.0mm Cast Virgin Optical Acrylic",
      price: "2299",
      handle: "amoeba-wavy-mirror",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
      caption: "Undulating asymmetrical edge cut by diamond laser.",
      variantId: "gid://shopify/ProductVariant/51037139435781",
    },
    {
      id: "tv-2",
      code: "ACT-02",
      title: "Diet Coke Silhouette",
      series: "Viral Pop-Art Series",
      spec: "3.0mm Laser Precision Silver Chrome",
      price: "1899",
      handle: "diet-coke-mirror",
      image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
      caption: "Cult-classic beverage silhouette with flush wall standoffs.",
      variantId: "gid://shopify/ProductVariant/51037139435779",
    },
    {
      id: "tv-3",
      code: "ACT-03",
      title: "DAMN Album Sculpture",
      series: "Pop-Culture Limited Edition",
      spec: "Micro-Polished Beveled Chrome",
      price: "2299",
      handle: "damn-album-mirror",
      image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80",
      caption: "Iconic typography rendered in 100% shatterproof acrylic.",
      variantId: "gid://shopify/ProductVariant/51037139435782",
    },
  ];

  const activeConvex = convexOptions[activeConvexIdx];

  const handleQuickAdd = (
    title: string,
    variantId: string,
    handle: string,
    price: string,
    imageUrl: string
  ) => {
    addToCart(
      {
        variantId,
        productId: variantId,
        title,
        handle,
        price: parseFloat(price),
        currency: "INR",
        imageUrl,
      },
      1
    );
    setAddedItem(variantId);
    setTimeout(() => {
      setAddedItem(null);
      openCart();
    }, 600);
  };

  return (
    <section id="story" className="py-24 sm:py-32 bg-[#f8f3dd] text-[#141414] border-t border-[#e5e0cb] relative overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fefff5] border border-[#e5e0cb] text-xs font-mono text-[#736e4e] mb-3 shadow-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-[#660707]" />
              <span>CATEGORY DUO // SERIES 01</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-[#141414]">
              Two Mediums. Infinite Reflections<span className="text-[#660707]">.</span>
            </h2>
            <p className="text-[#3a392d] text-sm sm:text-base mt-2 max-w-xl font-sans font-light">
              On the left, the spherical 180° panoramic Convex Lens. On the right, our laser-sculpted Architectural Cast Acrylic series.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs font-mono text-[#736e4e]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#660707]" />
              LEFT: CONVEX MIRROR
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#141414]" />
              RIGHT: ACRYLIC MIRRORS
            </span>
          </div>
        </div>

        {/* Main Side-by-Side Dual Column Grid (Exact Layout from reference image) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* ========================================================== */}
          {/* LEFT COLUMN: THE POSTER CARD (CONVEX MIRROR SHOWCASE)     */}
          {/* ========================================================== */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative rounded-3xl bg-[#920914] text-white p-6 sm:p-9 flex flex-col justify-between shadow-2xl overflow-hidden border border-[#b2101e] h-full min-h-[680px]">
              {/* Subtle Noise / Radial Glow Texture */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)] pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-black/40 blur-3xl pointer-events-none" />

              {/* Poster Top Bar */}
              <div className="relative z-10 flex items-start justify-between gap-6 mb-6">
                <div>
                  <h3 className="font-mono text-2xl sm:text-4xl font-black tracking-tight text-white leading-none">
                    SELECTED
                    <br />
                    CONVEX 26
                  </h3>
                  <p className="mt-4 text-[11px] sm:text-xs font-mono leading-relaxed text-white/80 max-w-xs">
                    {activeConvex.desc}
                  </p>
                </div>

                <div className="text-right flex flex-col items-end">
                  <div className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center font-mono text-xs font-bold bg-white/10 backdrop-blur-sm mb-2 shadow-sm">
                    180°
                  </div>
                  <span className="text-[9px] font-mono tracking-widest uppercase text-white/70 block">
                    MADE TO BE
                    <br />
                    REFLECTED
                  </span>
                </div>
              </div>

              {/* Main Center Convex Mirror Display */}
              <div className="relative z-10 my-4 flex-1 flex flex-col items-center justify-center">
                <div className="relative w-full aspect-[4/3] max-w-[480px] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 bg-black/50 group">
                  <Image
                    src={activeConvex.image}
                    alt={activeConvex.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    suppressHydrationWarning
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                  {/* Convex curvature aesthetic ring badge */}
                  <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-[10px] font-mono tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    <span>CONVEX HEMISPHERE LENS</span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-xs font-mono">
                    <div>
                      <span className="text-white font-bold block text-sm">{activeConvex.name}</span>
                      <span className="text-white/70 text-[11px]">{activeConvex.size}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-amber-300 font-bold text-sm block">₹{activeConvex.price}</span>
                      <span className="text-white/50 line-through text-[10px]">₹{activeConvex.compareAt}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Thumbnail Bar (Matching reference: 01 STATIC, 02 RELAY, 03 KINETIC) */}
              <div className="relative z-10 pt-6 border-t border-white/20">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-white/70 mb-3">
                  <span>SELECT EDITION:</span>
                  <Link
                    href="/collections/convex-selfie"
                    className="hover:text-white underline underline-offset-2 flex items-center gap-1 transition-colors"
                  >
                    <span>ALL CONVEX</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {convexOptions.map((opt, idx) => (
                    <button
                      key={opt.id}
                      onClick={() => setActiveConvexIdx(idx)}
                      className={`p-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                        activeConvexIdx === idx
                          ? "bg-white text-[#920914] border-white shadow-lg scale-[1.02]"
                          : "bg-black/30 hover:bg-black/50 border-white/20 text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-1">
                        <span>{opt.code}</span>
                        <span className="text-[9px] opacity-80">{opt.label}</span>
                      </div>
                      <div className="relative w-full aspect-[16/10] rounded-md overflow-hidden bg-black/40 mb-1.5">
                        <Image
                          src={opt.image}
                          alt={opt.name}
                          fill
                          sizes="150px"
                          suppressHydrationWarning
                          className="object-cover"
                        />
                      </div>
                      <span className="block text-[11px] font-bold font-mono truncate">{opt.name.split(" ")[0]} {opt.name.split(" ")[1]}</span>
                      <span className="block text-[10px] font-mono opacity-80">₹{opt.price}</span>
                    </button>
                  ))}
                </div>

                {/* Direct CTA */}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() =>
                      handleQuickAdd(
                        activeConvex.name,
                        activeConvex.variantId,
                        activeConvex.handle,
                        activeConvex.price,
                        activeConvex.image
                      )
                    }
                    className="flex-1 bg-white hover:bg-[#fefff5] text-[#920914] py-3 px-4 rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    {addedItem === activeConvex.variantId ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>ADDED TO BAG!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>ADD CONVEX TO BAG • ₹{activeConvex.price}</span>
                      </>
                    )}
                  </button>
                  <Link
                    href={`/products/${activeConvex.handle}`}
                    className="p-3 bg-black/40 hover:bg-black/60 text-white rounded-xl border border-white/20 flex items-center justify-center transition-colors"
                    title="View details"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================== */}
          {/* RIGHT COLUMN: THE ARCHITECTURAL STACK (ACRYLIC MIRRORS)    */}
          {/* ========================================================== */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            {/* Header info */}
            <div className="bg-[#fefff5] p-5 sm:p-6 rounded-2xl border border-[#e5e0cb] shadow-sm mb-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#736e4e] block">
                  CRAFT INSTALLATION // 03 MONITORS
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#141414] mt-0.5">
                  Architectural Acrylic Mirrors
                </h3>
              </div>
              <Link
                href="/collections/all"
                className="text-xs font-mono text-[#660707] hover:text-[#141414] font-bold flex items-center gap-1 transition-colors"
              >
                <span>VIEW ALL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Vertical Trio Stack (Exact Aesthetic recreation of the 3 stacked CRT monitors) */}
            <div className="flex-1 flex flex-col justify-between space-y-4">
              {acrylicStack.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => setActiveTvIdx(idx)}
                  className={`group relative rounded-2xl bg-[#141414] text-[#fefff5] border transition-all duration-300 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 cursor-pointer shadow-xl ${
                    activeTvIdx === idx
                      ? "border-[#660707] ring-2 ring-[#660707]/30 scale-[1.01]"
                      : "border-[#262626] hover:border-[#404040]"
                  }`}
                >
                  {/* CRT / Monitor Styled Mirror Frame */}
                  <div className="relative w-full sm:w-44 h-36 rounded-xl overflow-hidden border-2 border-[#333333] bg-black shrink-0 shadow-inner group-hover:border-[#660707] transition-colors">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="220px"
                      suppressHydrationWarning
                      className="object-cover filter grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500"
                    />
                    {/* Retro CRT scanline effect */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none opacity-40" />
                    {/* Glass bulb curvature highlight */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 pointer-events-none" />

                    <div className="absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded font-mono text-[9px] text-[#736e4e] uppercase border border-white/10">
                      {item.code}
                    </div>

                    <div className="absolute bottom-2 right-2 bg-[#660707] text-[#fefff5] px-2 py-0.5 rounded font-mono text-[10px] font-bold">
                      ₹{item.price}
                    </div>
                  </div>

                  {/* Frame Description & Specs */}
                  <div className="flex-1 flex flex-col justify-between w-full">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono tracking-widest text-[#736e4e] uppercase">
                          {item.series}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          Zero Shatter
                        </span>
                      </div>
                      <h4 className="font-serif text-lg font-bold text-[#fefff5] mt-1 group-hover:text-[#f8f3dd] transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs font-sans text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-neutral-800 flex items-center justify-between text-xs font-mono">
                      <span className="text-[#736e4e] text-[11px]">{item.spec}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickAdd(item.title, item.variantId, item.handle, item.price, item.image);
                        }}
                        className="text-[#fefff5] hover:text-[#f8f3dd] bg-[#222222] hover:bg-[#660707] px-3 py-1.5 rounded-lg border border-neutral-700 transition-colors flex items-center gap-1.5 cursor-pointer text-[11px]"
                      >
                        {addedItem === item.variantId ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <ShoppingBag className="w-3 h-3" />
                        )}
                        <span>{addedItem === item.variantId ? "ADDED" : "ADD TO BAG"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Decorative Studio Cable Base Detail (as seen in the reference photo's floor cables) */}
              <div className="pt-2 px-4 flex items-center justify-between text-[11px] font-mono text-[#736e4e]">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#141414]" />
                  <span>3.0mm–4.0mm Virgin Optical Acrylic Sheets</span>
                </div>
                <span>Diamond Laser Clean Cut</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================== */}
        {/* FLOATING ACTION PILL DOCK (Matching reference bottom dock) */}
        {/* ========================================================== */}
        <div className="mt-14 max-w-4xl mx-auto">
          <div className="bg-[#141414]/95 backdrop-blur-md text-[#fefff5] p-3.5 sm:p-4 rounded-full border border-neutral-800 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 pl-2">
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#660707] shrink-0">
                <Image
                  src="/icon.png"
                  alt="juztmirrors emblem"
                  fill
                  sizes="32px"
                  suppressHydrationWarning
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-serif text-sm font-bold block text-white">
                  juztmirrors. <span className="font-mono text-xs text-[#736e4e] font-normal">• Dual Category Showcase</span>
                </span>
                <span className="text-[10px] font-mono text-neutral-400 block">
                  Free Express Shipping • 100% Zero-Damage Transit Warranty Across India
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-1">
              <Link
                href="/collections/convex-selfie"
                className="bg-[#920914] hover:bg-[#b2101e] text-white px-4 py-2 rounded-full font-mono text-xs font-semibold tracking-wider transition-all shadow-sm"
              >
                SHOP CONVEX
              </Link>
              <Link
                href="/collections/all"
                className="bg-[#fefff5] hover:bg-[#f8f3dd] text-[#141414] px-4 py-2 rounded-full font-mono text-xs font-semibold tracking-wider transition-all shadow-sm"
              >
                SHOP ACRYLIC
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
