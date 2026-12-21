import { pageMetadata } from "@/lib/seo/pages";

export const metadata = pageMetadata("/orders");

export default function OrdersLayout({children}: {children: React.ReactNode}) {
  return children;
}
