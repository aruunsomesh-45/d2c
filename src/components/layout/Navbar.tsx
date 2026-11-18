"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useLocale } from "@/components/localization/LocaleProvider";
import { LanguageSwitcher } from "@/components/localization/LanguageSwitcher";
import { Search, User, ShoppingBag, Menu, X, ArrowRight } from "lucide-react";
import { AnnouncementBar } from "./AnnouncementBar";

export function Navbar() {
  const { totalQuantity, openCart } = useCart();
  const { dictionary, locale } = useLocale();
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

  const basePath = locale === "hi" ? "/hi" : "";

  const navLinks = [
    { label: dictionary.nav.home, href: basePath ? `${basePath}` : "/" },
    { label: dictionary.nav.shop, href: `${basePath}/collections/all` },
    { label: dictionary.nav.aboutUs, href: `${basePath}#story` },
    { label: dictionary.nav.blogs, href: `${basePath}#blogs` },
    { label: dictionary.nav.contactUs, href: `${basePath}/contact` },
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
          className={`w-full bg-[#EDEBDD]/95 backdrop-blur-md transition-all duration-300 border-b border-[#C9C4B5] shadow-sm ${
            isScrolled ? "py-3 shadow-md" : "py-4 sm:py-5"
          }`}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between">
            {/* Left: Brand Logo with square emblem and prominent text */}
            <Link href={basePath ? `${basePath}` : "/"} className="group flex items-center gap-2.5 sm:gap-3.5" suppressHydrationWarning>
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
                  className="object-cover"
                />
              </div>
              <span className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#1B1717] group-hover:text-[#810100] transition-colors leading-none drop-shadow-sm">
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

            {/* Right: Language Switcher + Search + User + Bag + Mobile Menu */}
            <div className="flex items-center space-x-2.5 sm:space-x-4">
              {/* Premium Language Switcher */}
              <div className="hidden md:block">
                <LanguageSwitcher />
              </div>

              {/* 1. Search Icon (Desktop only) */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="hidden md:flex text-[#1B1717] hover:text-[#810100] p-1.5 transition-colors cursor-pointer"
                aria-label={dictionary.nav.searchPlaceholder}
                title="Search collection"
              >
                <Search className="w-5 h-5 stroke-[1.8]" />
              </button>

              {/* 2. User Account Icon (Desktop only) */}
              <Link
                href={`${basePath}#contact`}
                className="hidden md:flex text-[#1B1717] hover:text-[#810100] p-1.5 transition-colors"
                aria-label="Account and concierge support"
                title="Customer Concierge"
              >
                <User className="w-5 h-5 stroke-[1.8]" />
              </Link>

              {/* 3. Shopping Bag Icon with counter badge */}
              <button
                onClick={openCart}
                className="relative text-[#1B1717] hover:text-[#810100] p-1.5 transition-colors cursor-pointer group"
                aria-label={dictionary.nav.cart}
                title={dictionary.nav.cart}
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
                className="md:hidden text-[#1B1717] hover:text-[#810100] p-1.5 -mr-1 transition-colors cursor-pointer"
                aria-label={dictionary.nav.menu}
              >
                <Menu className="w-6 h-6 stroke-[1.8]" />
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Search Input overlay */}
        {searchOpen && (
          <div className="w-full bg-[#0B0C0E]/95 backdrop-blur-xl border-b border-white/10 py-3 px-4 transition-all">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={dictionary.nav.searchPlaceholder}
                  className="w-full bg-white/[0.05] border border-white/20 rounded-full pl-9 pr-10 py-2 text-xs text-white placeholder-neutral-400 focus:outline-none focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3 text-neutral-300 hover:text-[#FFC928]"
                  aria-label={dictionary.common.close}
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
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-[#0B0C0E]/95 backdrop-blur-2xl text-white h-full p-5 sm:p-6 flex flex-col justify-between border-r border-white/10 shadow-2xl z-10 overflow-y-auto min-h-screen">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <div className="flex items-center gap-3" suppressHydrationWarning>
                  <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-md ring-1 ring-white/20 bg-neutral-900 shrink-0" suppressHydrationWarning>
                    <Image
                      src="/icon.png"
                      alt="juztmirrors emblem"
                      fill
                      sizes="36px"
                      suppressHydrationWarning
                      className="object-cover"
                    />
                  </div>
                  <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#EDEBDD]">
                    juztmirrors<span className="text-[#FFC928]">.</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-neutral-300 hover:text-[#FFC928] p-1"
                  aria-label={dictionary.common.close}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Language Selector */}
              <div className="py-4 border-b border-white/10 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-neutral-400 font-sans font-medium">
                  {locale === "hi" ? "भाषा" : "Language"}
                </span>
                <LanguageSwitcher />
              </div>

              <div className="mt-6 flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-sm font-medium text-neutral-200 hover:text-[#FFC928] border-b border-white/10"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-neutral-500" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 text-xs font-sans font-normal text-neutral-400 space-y-1.5">
              <p className="font-semibold text-white">juztmirrors. Studio</p>
              <p className="text-neutral-400">{dictionary.common.tagline}</p>
              <p className="text-[#FFC928] font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFC928]" />
                {dictionary.common.freeExpressDelivery}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
