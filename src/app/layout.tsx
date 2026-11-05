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
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100 selection:bg-amber-400 selection:text-neutral-950">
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
