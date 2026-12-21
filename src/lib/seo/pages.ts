import type { Metadata } from "next";
import pages from "./pages.json";
import { DEFAULT_OG_IMAGE } from "./site";

export function pageCopy(path: string) {
  return Object.hasOwn(pages, path) ? pages[path as keyof typeof pages] : undefined;
}

export function pageMetadata(path: string, seo?: { title?: string | null; description?: string | null }): Metadata {
  const copy = pageCopy(path);
  const title = seo?.title?.trim() || copy?.title;
  const description = seo?.description?.trim() || copy?.description;
  const utility = ["/orders","/track","/checkout"].includes(path);
  return {
    title, description,
    alternates: {canonical:path},
    ...(utility ? {robots:{index:false,follow:true}} : {}),
    openGraph: {title,description,url:path,type:"website",siteName:"JuztMirrors",locale:"en_IN",images:[DEFAULT_OG_IMAGE]},
    twitter: {card:"summary_large_image",title,description,images:[DEFAULT_OG_IMAGE.url]},
  };
}
