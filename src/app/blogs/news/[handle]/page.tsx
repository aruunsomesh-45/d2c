import { notFound, redirect } from "next/navigation";
import { findStory } from "../../journal";

export const dynamic = "force-dynamic";

export default async function NewsPost({ params }: { params: Promise<{ handle: string }> }) {
  const article = await findStory((await params).handle);
  if (article?.blogHandle !== "news") notFound();
  redirect("/blogs/" + article.handle);
}
