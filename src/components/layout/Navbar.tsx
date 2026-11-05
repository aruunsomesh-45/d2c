"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Search, User, ShoppingBag, Menu, X, ArrowRight } from "lucide-react";
import { AnnouncementBar } from "./AnnouncementBar";

export function Navbar() {
  const { totalQuantity, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  useEffect(() => {
    let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;
    let ticking = false;

    const updateScroll = () => {
      const currentScrollY = window.scrollY;
      const scrolled = currentScrollY > 20;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));

      if (currentScrollY <= 40) {
        setShowAnnouncement((prev) => (!prev ? true : prev));
      } else if (currentScrollY > lastScrollY + 4 && currentScrollY > 70) {
        // Scrolling DOWN -> hide discount bar
        setShowAnnouncement((prev) => (prev ? false : prev));
      } else if (currentScrollY < lastScrollY - 4) {
        // Scrolling UP -> reveal discount bar
        setShowAnnouncement((prev) => (!prev ? true : prev));
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "#hero-track" },
    { label: "All Mirrors", href: "#collection" },
    { label: "New In", href: "#collection" },
    { label: "Collections", href: "#collection" },
    { label: "Craftsmanship", href: "#story" },
    { label: "Contact", href: "#contact" },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const el = document.getElementById("collection");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full shadow-xs">
        {/* Dynamic Discount & Policy Ticker Bar: auto-hides on scroll down, shows on scroll up / navbar */}
        <AnnouncementBar isVisible={showAnnouncement} />

        {/* Main Sticky Luxury Navbar */}
        <div
          className={`w-full bg-[#fefff5]/95 backdrop-blur-md transition-all duration-300 border-b border-[#e5e0cb] ${
            isScrolled ? "py-3 shadow-sm" : "py-4 sm:py-5"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            {/* Left: Mobile hamburger */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden text-[#141414] hover:text-[#660707] p-1 -ml-1 transition-colors"
                aria-label="Open mobile navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Brand Logo with circular favicon avatar */}
              <a href="#hero-track" className="group flex items-center gap-2.5 sm:gap-3" suppressHydrationWarning>
                <div
                  suppressHydrationWarning
                  className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shadow-sm shrink-0 ring-1 ring-[#660707]/30"
                >
                  <Image
                    src="/icon.png"
                    alt="juztmirrors circular emblem"
                    fill
                    priority
                    sizes="36px"
                    suppressHydrationWarning
                    className="object-cover"
                  />
                </div>
                <span className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-[#141414] group-hover:text-[#660707] transition-colors leading-none">
                  juztmirrors
                </span>
              </a>
            </div>

            {/* Center: Desktop Navigation Links (exact layout like reference image) */}
            <nav className="hidden md:flex items-center space-x-7 lg:space-x-9 text-[13px] font-sans font-medium text-[#141414]">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-[#141414] hover:text-[#660707] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#660707] hover:after:w-full after:transition-all after:duration-200"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Right: Three Minimalist Icons (Search, User, Shopping Bag) */}
            <div className="flex items-center space-x-4 sm:space-x-5">
              {/* 1. Search Icon */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-[#141414] hover:text-[#660707] p-1.5 transition-colors cursor-pointer"
                aria-label="Search mirrors"
                title="Search collection"
              >
                <Search className="w-5 h-5 stroke-[1.8]" />
              </button>

              {/* 2. User Account Icon */}
              <a
                href="#contact"
                className="text-[#141414] hover:text-[#660707] p-1.5 transition-colors"
                aria-label="Account and concierge support"
                title="Customer Concierge"
              >
                <User className="w-5 h-5 stroke-[1.8]" />
              </a>

              {/* 3. Shopping Bag Icon with counter badge */}
              <button
                onClick={openCart}
                className="relative text-[#141414] hover:text-[#660707] p-1.5 transition-colors cursor-pointer group"
                aria-label="View shopping bag"
                title="Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
                <span
                  suppressHydrationWarning
                  className="absolute -top-1 -right-1.5 bg-[#660707] text-[#fefff5] font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-mono shadow-sm group-hover:scale-110 transition-transform"
                >
                  {totalQuantity}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Search Input Bar */}
        {searchOpen && (
          <div className="border-t border-[#e5e0cb] bg-[#fefff5] py-3 px-4 sm:px-6">
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-[#736e4e] absolute left-3" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search mirrors (e.g. Convex, Diet Coke, Wavy, 3mm acrylic)..."
                  className="w-full bg-[#f8f3dd] border border-[#e5e0cb] rounded-full pl-9 pr-10 py-2 text-xs text-[#141414] placeholder-[#736e4e]/70 focus:outline-none focus:border-[#660707]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3 text-[#736e4e] hover:text-[#141414]"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-[#fefff5] text-[#141414] h-full p-6 flex flex-col justify-between border-r border-[#e5e0cb] shadow-2xl z-10">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#e5e0cb]">
                <div className="flex items-center gap-2.5" suppressHydrationWarning>
                  <div className="relative w-7 h-7 rounded-full overflow-hidden shadow-sm" suppressHydrationWarning>
                    <Image
                      src="/icon.png"
                      alt="juztmirrors"
                      fill
                      sizes="28px"
                      suppressHydrationWarning
                      className="object-cover"
                    />
                  </div>
                  <span className="font-serif text-2xl font-bold tracking-tight text-[#141414]">
                    juztmirrors
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[#736e4e] hover:text-[#141414] p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-8 flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-sm font-medium text-[#141414] hover:text-[#660707] border-b border-[#e5e0cb]/60"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#736e4e]" />
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#e5e0cb] text-xs font-mono text-[#736e4e] space-y-1.5">
              <p className="font-semibold text-[#141414]">juztmirrors. Studio</p>
              <p>Handcrafted Optical Cast Acrylic Mirrors</p>
              <p className="text-[#660707] font-medium">Free Express Delivery Across India</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
