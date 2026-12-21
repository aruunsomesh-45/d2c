import { pageCopy } from "@/lib/seo/pages";
import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo/site";
import { notFound } from "next/navigation";
import { findStory } from "../journal";
import { Newspaper } from "../Newspaper";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}:{params:Promise<{handle:string}>}):Promise<Metadata> {
  const article = await findStory((await params).handle);
  if (!article) return {};
  const url = absoluteUrl("/blogs/"+article.handle);
  const images = article.image ? [new URL(article.image.url,url).href] : [];
  return {
    title: pageCopy("/blogs/"+article.handle)?.title || article.title+" | JuztMirrors", description:article.excerpt,
    alternates:{canonical:url},
    openGraph:{type:"article",url,title:article.title,description:article.excerpt,images,publishedTime:article.publishedAt},
    twitter:{card:"summary_large_image",title:article.title,description:article.excerpt,images}
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const article = await findStory(handle);
  if (!article) notFound();
  const url = absoluteUrl("/blogs/"+article.handle);
  const schema = {
    "@context":"https://schema.org","@type":"BlogPosting", headline:article.title,
    mainEntityOfPage:url,description:article.excerpt,datePublished:article.publishedAt,
    image:article.image ? new URL(article.image.url,url).href : undefined,
    publisher:{"@type":"Organization",name:"JUZTMIRRORS",url:absoluteUrl("/")},
    author:article.authorV2?.name ? {"@type":"Person",name:article.authorV2.name} : undefined
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <Newspaper article={article}/>
  </>;
}
