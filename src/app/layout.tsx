import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { LeadCaptureModal } from "@/components/modals/LeadCaptureModal";
import { playfairDisplay, dmSans } from "./fonts";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "juztmirrors. — Contemporary Sculptural & Pop-Art Acrylic Mirrors",
  description:
    "Custom acrylic mirrors in India: convex selfie mirrors, bespoke sizes, custom logo mirrors and artist editions. Shatterproof, made to order, free delivery.",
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
      "Custom acrylic mirrors made to order in India: bespoke sizes, vector cuts and custom logos, plus convex lenses and artist-edition designs.",
    type: "website",
    locale: "en_IN",
    siteName: "juztmirrors.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "juztmirrors. — Contemporary Sculptural Mirrors",
    description: "Custom acrylic mirrors made to order in India: bespoke sizes, vector cuts and custom logos, plus convex lenses and artist-edition designs.",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=gambarino@400&f[]=general-sans@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`min-h-screen flex flex-col bg-[#EDEBDD] text-[#1B1717] selection:bg-[#810100] selection:text-[#EDEBDD] font-sans ${playfairDisplay.variable} ${dmSans.variable}`}
        suppressHydrationWarning
      >
        <SmoothScrollProvider>
          <CartProvider>
            <Navbar />
            <CartDrawer />
            <LeadCaptureModal />
            <main className="relative z-10 bg-[#EDEBDD] text-[#1B1717] flex-1 min-h-screen">{children}</main>
            <Footer />
          </CartProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
