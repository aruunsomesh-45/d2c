import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";

export const metadata: Metadata = {
  title: "juztmirrors. — Contemporary Sculptural & Pop-Art Acrylic Mirrors",
  description:
    "Handcrafted shatterproof acrylic mirrors, wide-angle convex selfie lenses, and pop-culture silhouettes. Free express delivery across India with 100% transit damage guarantee.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/icon.png",
  },
  keywords: [
    "acrylic mirror",
    "convex mirror",
    "selfie mirror",
    "diet coke mirror",
    "wavy mirror",
    "aesthetic decor India",
    "juztmirrors",
    "fluxtheory",
  ],
  openGraph: {
    title: "juztmirrors. — Contemporary Sculptural Mirrors",
    description:
      "Handcrafted shatterproof acrylic mirrors, wide-angle convex selfie lenses, and pop-culture silhouettes.",
    type: "website",
    locale: "en_IN",
    siteName: "juztmirrors.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter+Tight:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#0a0a0b] text-[#f4f1ea] selection:bg-amber-400 selection:text-neutral-950 font-sans" suppressHydrationWarning>
        <CartProvider>
          <AnnouncementBar />
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
