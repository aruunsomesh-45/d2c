import { pageMetadata } from "@/lib/seo/pages";
import type { Metadata } from "next";
import Link from "next/link";
import { journal } from "./journal";
import { Newspaper } from "./Newspaper";
import styles from "./paper.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMetadata("/blogs");

export default async function BlogsPage(){
  const [lead,...rest] = await journal();
  if (!lead) return <section className={styles.empty}><h1>The Mirror Post</h1><p>Our first edition is on its way.</p><Link href="/collections/all">Explore mirrors &rarr;</Link></section>;
  return <>
    <Newspaper article={lead} front/>
    {rest.length>0 && <section className={styles.archive}>
      <h2>Custom mirrors for brands</h2>
      <Link href="/collections/the-custom-edit">Explore personalised mirrors &rarr;</Link>
      {rest.map(a=><Link key={a.id} href={"/blogs/"+a.handle}>{a.title} &rarr;</Link>)}
    </section>}
  </>;
}
