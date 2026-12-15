import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getShopifyArticleByHandle } from "@/lib/shopify/blogs";

export const revalidate = 60;

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const article = await getShopifyArticleByHandle(handle);
  if (!article) notFound();

  return (
    <article className="min-h-screen bg-[#EDEBDD] text-[#1B1717] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider text-[#810100] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Blogs</span>
        </Link>

        <header className="space-y-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#5D5552]">
            {new Date(article.publishedAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1B1717]">
            {article.title}
          </h1>
        </header>

        {article.image?.url && (
          <div className="overflow-hidden rounded-2xl border border-[#C9C4B5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.image.url}
              alt={article.image.altText || article.title}
              className="w-full h-auto object-cover"
            />
          </div>
        )}

        <div
          className="prose prose-neutral max-w-none font-sans text-sm sm:text-base leading-relaxed text-[#1B1717]"
          dangerouslySetInnerHTML={{ __html: article.contentHtml }}
        />
      </div>
    </article>
  );
}
