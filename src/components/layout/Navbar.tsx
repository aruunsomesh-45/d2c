"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Search, ShoppingBag, Menu, X, ArrowRight } from "lucide-react";
import { AnnouncementBar } from "./AnnouncementBar";

export function Navbar() {
  const router = useRouter();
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
    { label: "Home", href: "/" },
    { label: "Shop All", href: "/collections/all" },
    { label: "About Us", href: "/about" },
    { label: "Blogs", href: "/blogs" },
    { label: "Your Orders", href: "/orders" },
    { label: "Mounting & FAQs", href: "/#faq" },
    { label: "Contact & Custom", href: "/contact" },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const term = searchQuery.trim();
    router.push(term ? "/collections/all?q=" + encodeURIComponent(term) : "/collections/all");
  };

  return (
    <>
      <header data-hero-nav className="relative z-40 w-full shadow-xs">
        {/* Dynamic Discount & Policy Ticker Bar */}
        <AnnouncementBar isVisible={showAnnouncement} />

        {/* Main Sticky Luxury Navbar */}
        <div
          className={`w-full bg-[#EDEBDD]/95 backdrop-blur-md transition-all duration-300 border-b border-[#C9C4B5] shadow-xs ${
            isScrolled ? "py-3 shadow-sm" : "py-4 sm:py-5"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            {/* Left: Brand Logo with square emblem and prominent text */}
            <Link href="/" className="group flex items-center gap-2.5 sm:gap-3.5" suppressHydrationWarning>
              <div
                suppressHydrationWarning
                className="relative w-9 h-9 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md shrink-0 ring-1 ring-[#1B1717]/10 bg-[#1B1717] transition-transform group-hover:scale-105"
              >
                <Image
                  src="/icon.png"
                  alt="juztmirrors emblem"
                  fill
                  priority
                  sizes="48px"
                  suppressHydrationWarning
                  className="object-cover scale-[1.28]"
                />
              </div>
              <span className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#1B1717] group-hover:text-[#810100] transition-colors leading-none drop-shadow-xs">
                juztmirrors<span className="text-[#810100]">.</span>
              </span>
            </Link>

            {/* Center: Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-6 lg:space-x-8 text-[13px] font-sans font-medium text-[#1B1717]/90">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-[#1B1717]/90 hover:text-[#810100] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#810100] hover:after:w-full after:transition-all after:duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right: Search + User + Bag + Mobile Menu */}
            <div className="flex items-center space-x-2.5 sm:space-x-4">
              {/* 1. Search Icon (Desktop only) */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="flex text-[#1B1717] hover:text-[#810100] p-1.5 transition-colors cursor-pointer"
                aria-label="Search mirror collection"
                title="Search collection"
              >
                <Search className="w-5 h-5 stroke-[1.8]" />
              </button>

              {/* 2. Shopping Bag Icon with counter badge */}
              <button
                onClick={openCart}
                className="relative text-[#1B1717] hover:text-[#810100] p-1.5 transition-colors cursor-pointer group"
                aria-label="Shopping Bag"
                title="Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
                <span
                  suppressHydrationWarning
                  className="absolute -top-1 -right-1.5 bg-[#810100] text-[#EDEBDD] font-semibold text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-sans shadow-xs group-hover:scale-110 transition-transform"
                >
                  {totalQuantity}
                </span>
              </button>

              {/* 4. Mobile Hamburger Menu */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden flex items-center justify-center min-h-11 min-w-11 text-[#1B1717] hover:text-[#810100] -mr-1 transition-colors cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-6 h-6 stroke-[1.8]" />
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Search Input overlay */}
        {searchOpen && (
          <div className="w-full bg-[#EDEBDD] border-b border-[#C9C4B5] py-3 px-4 transition-all shadow-md">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-[#5D5552] absolute left-3" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  maxLength={80}
                  aria-label="Search products"
                  placeholder="Search mirror collection..."
                  className="w-full bg-[#F5F3E9] border border-[#C9C4B5] rounded-full pl-9 pr-10 py-2 text-xs text-[#1B1717] placeholder-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3 text-[#5D5552] hover:text-[#810100]"
                  aria-label="Close search"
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
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-[#EDEBDD] text-[#1B1717] h-full p-5 sm:p-6 flex flex-col justify-between border-r border-[#C9C4B5] shadow-2xl z-10 overflow-y-auto min-h-screen">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#C9C4B5]/60">
                <div className="flex items-center gap-3" suppressHydrationWarning>
                  <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-md ring-1 ring-[#1B1717]/10 bg-[#1B1717] shrink-0" suppressHydrationWarning>
                    <Image
                      src="/icon.png"
                      alt="juztmirrors emblem"
                      fill
                      sizes="36px"
                      suppressHydrationWarning
                      className="object-cover scale-[1.28]"
                    />
                  </div>
                  <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#1B1717]">
                    juztmirrors<span className="text-[#810100]">.</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[#1B1717] hover:text-[#810100] p-1"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-sm font-medium text-[#1B1717] hover:text-[#810100] border-b border-[#C9C4B5]/60 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#5D5552]" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#C9C4B5]/60 text-xs font-sans text-[#5D5552] space-y-1.5">
              <p className="font-semibold text-[#1B1717]">juztmirrors. Studio</p>
              <p className="text-[#5D5552]">Contemporary Sculptural & Acrylic Mirrors</p>
              <p className="text-[#810100] font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#810100]" />
                Free Express Delivery Pan-India
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
