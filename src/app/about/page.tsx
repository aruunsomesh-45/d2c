import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us — juztmirrors.",
  description:
    "From the six of us to your little corner of the world. Meet the six friends behind JuztMirrors in Chennai.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717]">
      {/* Hero Image (full-bleed, zero wasted space) */}
      <section className="w-full overflow-hidden bg-[#1B1717]">
        <picture className="block w-full">
          <source media="(max-width: 767px)" srcSet="/images/about-team-mobile.jpg" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/about-team.jpg"
            alt="The six friends behind JuztMirrors"
            className="block w-full h-auto max-h-[82vh] md:max-h-none object-cover object-top"
          />
        </picture>
      </section>

      {/* Story Copy */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-6">
        <div>
          <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#810100]">
            Our Story
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1B1717] leading-tight">
            From the six of us to your little corner of the world.
          </h1>
        </div>
        <p className="text-base sm:text-lg font-sans leading-relaxed text-[#1B1717]">
          That&apos;s us in the photo, the six friends behind{" "}
          <span className="font-serif font-bold text-[#810100]">juztmirrors</span>. We met as
          business students at IVB in Chennai, and a college challenge gave us our first chance to
          build something together. Somewhere between the late-night conversations, the jokes, and
          the &ldquo;wait, hear me out&rdquo; moments, this little brand became personal to all six
          of us.
        </p>

        <p className="text-base sm:text-lg font-sans leading-relaxed text-[#5D5552]">
          It still feels surreal that a mirror we dreamed up after class could find a place in your
          room. When you choose one of our pieces, you&apos;re putting your trust in us. From the
          finish around the edges to the way we pack it for your doorstep, we promise to give it the
          same care we&apos;d give one made for our own rooms.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-5">
            <h2 className="font-serif text-lg font-semibold text-[#1B1717]">Optical Cast Acrylic</h2>
            <p className="mt-1.5 text-xs sm:text-sm font-sans text-[#5D5552] leading-relaxed">
              Shatterproof, lightweight, and laser-cut for crisp reflections without heavy glass.
            </p>
          </div>
          <div className="rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-5">
            <h2 className="font-serif text-lg font-semibold text-[#1B1717]">Renter-Friendly Mount</h2>
            <p className="mt-1.5 text-xs sm:text-sm font-sans text-[#5D5552] leading-relaxed">
              Installs cleanly in minutes with heavy-duty adhesive—no drilling or wall damage.
            </p>
          </div>
          <div className="rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-5">
            <h2 className="font-serif text-lg font-semibold text-[#1B1717]">Crafted in Chennai</h2>
            <p className="mt-1.5 text-xs sm:text-sm font-sans text-[#5D5552] leading-relaxed">
              Designed by our studio at Express Avenue, Royapettah, and shipped across India.
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap gap-4">
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-2 rounded-full bg-[#810100] hover:bg-[#630000] px-7 py-3 text-xs font-sans font-semibold uppercase tracking-wider text-[#EDEBDD] transition-colors"
          >
            <span>Explore Mirrors</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-[#1B1717] px-7 py-3 text-xs font-sans font-semibold uppercase tracking-wider text-[#1B1717] hover:bg-[#1B1717] hover:text-[#EDEBDD] transition-colors"
          >
            <span>Request Custom Quote</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
