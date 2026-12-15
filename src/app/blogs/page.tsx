import Link from "next/link";
import type { Metadata } from "next";
import { getShopifyArticles } from "@/lib/shopify/blogs";
import { ArrowRight } from "lucide-react";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blogs — juztmirrors.",
  description: "Design notes, mirror styling guides, and studio stories from JuztMirrors.",
};

export default async function BlogsPage() {
  const articles = await getShopifyArticles();

  return (
    <div className="min-h-screen bg-[#EDEBDD] text-[#1B1717] py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-14">
          <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#810100]">
            Studio Journal
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1B1717]">
            Blogs
          </h1>
          <p className="mt-2 text-sm sm:text-base font-sans text-[#5D5552] max-w-xl">
            Styling guides, convex mirror care, and behind-the-scenes stories from our studio.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] p-8 text-center">
            <p className="text-sm font-sans text-[#5D5552]">
              No blog posts published yet. Publish your first article in Shopify Admin → Content → Blog posts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/blogs/${article.handle}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#C9C4B5] bg-[#F5F3E9] transition-colors hover:border-[#810100]"
              >
                {article.image?.url && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#1B1717]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.image.url}
                      alt={article.image.altText || article.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#810100]">
                      {new Date(article.publishedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <h2 className="mt-1.5 font-serif text-xl font-semibold text-[#1B1717] group-hover:text-[#810100] transition-colors">
                      {article.title}
                    </h2>
                    {article.excerpt && (
                      <p className="mt-2 text-xs font-sans text-[#5D5552] line-clamp-3">
                        {article.excerpt}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[#810100]">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
