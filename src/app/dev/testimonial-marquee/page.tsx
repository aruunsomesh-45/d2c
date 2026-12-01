import { notFound } from "next/navigation";
import TestimonialMarqueeDemo from "@/components/ui/demo";

/** Development preview of all five marquee variants. Not available in production. */
export default function TestimonialMarqueeDevPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="min-h-screen bg-[#EDEBDD] text-[#1B1717]">
      <h1 className="px-4 pt-10 font-serif text-3xl">Testimonial marquee preview</h1>
      <TestimonialMarqueeDemo />
    </main>
  );
}
