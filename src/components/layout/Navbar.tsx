"use client";

import React, { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Menu, X, ArrowRight } from "lucide-react";

export function Navbar() {
  const { totalQuantity, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "HERO 3D", href: "#hero-track" },
    { label: "ALL MIRRORS", href: "#collection" },
    { label: "CRAFTSMANSHIP", href: "#story" },
    { label: "COMMUNITY", href: "#reviews" },
    { label: "FAQ", href: "#faq" },
    { label: "CONTACT", href: "#contact" },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? "bg-[#0a0a0b]/95 backdrop-blur-md border-b border-neutral-800/80 py-3 shadow-2xl"
            : "bg-[#0a0a0b]/85 backdrop-blur-md border-b border-white/5 py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden text-neutral-300 hover:text-white p-2 -ml-2 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Logo */}
          <a href="#hero-track" className="group flex items-center gap-2.5">
            <svg className="w-5 h-4 fill-white" viewBox="0 0 22 18">
              <path d="M11 0l11 18h-6.200L11 9.600 6.200 18H0z" />
            </svg>
            <span className="font-serif text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-neutral-200 transition-colors">
              juztmirrors<span className="text-amber-400">.</span>
            </span>
            <span className="hidden sm:inline-block text-[9px] uppercase font-mono tracking-widest text-neutral-400 border border-neutral-800 px-1.5 py-0.5 rounded bg-neutral-900/80">
              VANTE
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-7 text-[11px] font-mono tracking-widest text-neutral-300">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-white hover:after:w-full after:transition-all after:duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-3.5">
            <a
              href="#contact"
              className="hidden lg:flex items-center gap-2 text-xs font-mono tracking-wider text-neutral-300 hover:text-white border border-neutral-700 hover:border-white px-3.5 py-1.5 rounded-full transition-all"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>LET'S TALK</span>
            </a>

            {/* Cart Button */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-white px-3.5 py-1.5 rounded-full transition-all group cursor-pointer shadow-lg"
              aria-label="View shopping bag"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-neutral-300 group-hover:text-white transition-colors" />
              <span className="text-xs font-mono hidden sm:inline">BAG</span>
              <span
                suppressHydrationWarning
                className="bg-white text-neutral-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-mono transition-transform group-hover:scale-110"
              >
                {totalQuantity}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-[#0a0a0b] text-white h-full p-6 flex flex-col justify-between border-r border-neutral-800 shadow-2xl z-10">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-neutral-800">
                <a
                  href="#hero-track"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-serif text-2xl font-bold tracking-tight"
                >
                  juztmirrors<span className="text-amber-400">.</span>
                </a>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-neutral-400 hover:text-white p-1"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mt-8 flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-sm font-mono tracking-wider text-neutral-300 hover:text-white border-b border-neutral-900"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-neutral-600" />
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-900 text-xs font-mono text-neutral-400 space-y-2">
              <p>Handcrafted Acrylic Reflections</p>
              <p className="text-neutral-300">Free Express Delivery Across India</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
