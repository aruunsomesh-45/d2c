import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] bg-[#EDEBDD] text-[#1B1717] flex items-center justify-center px-4 py-20 font-sans selection:bg-[#810100] selection:text-[#EDEBDD]">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#F5F3E9] border border-[#C9C4B5] text-[#810100] shadow-sm">
          <Compass className="w-8 h-8 stroke-[1.5]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono tracking-widest text-[#810100] uppercase">
            Error 404 — Reflection Not Found
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1B1717] tracking-tight">
            Lost in the Gallery
          </h1>
          <p className="text-sm text-[#5D5552] leading-relaxed max-w-sm mx-auto">
            The piece or page you are looking for has been moved, archived, or does not exist in our curated collection.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-xs font-semibold uppercase tracking-wider rounded-none transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            href="/collections/all"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-[#F5F3E9] hover:bg-[#EDEBDD] text-[#1B1717] border border-[#C9C4B5] text-xs font-semibold uppercase tracking-wider rounded-none transition-colors"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
