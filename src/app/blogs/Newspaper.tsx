import Image from "next/image";
import Link from "next/link";
import type { ShopifyArticle } from "@/lib/shopify/blogs";
import styles from "./paper.module.css";

export function Newspaper({ article:a, front=false }: {article:ShopifyArticle; front?:boolean}) {
  const html = a.contentHtml ?? "";
  const plainWords = html.replace(/<[^>]+>/g," ").trim();
  const words = plainWords ? plainWords.split(/\s+/).length : 1;
  const parsedDate = Date.parse(a.publishedAt);
  const date = Number.isFinite(parsedDate)
    ? new Date(parsedDate).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Kolkata"})
    : "Latest Edition";
  return <div className={styles.paper}>
    <article className={styles.sheet}>
      <header>
        {front && <h1 className={styles.journalTitle}>The Mirror Post</h1>}
        <Link href="/blogs" aria-label="The Mirror Post home">
          <svg className={styles.mast} viewBox="0 0 1000 150" role="img" aria-label="The Mirror Post">
            <text x="0" y="135" textLength="1000" lengthAdjust="spacingAndGlyphs">THE MIRROR POST</text>
          </svg>
        </Link>
        <div className={styles.strip}>
          <span>{a.tags?.[0] || a.blogTitle}</span><b aria-hidden>*</b>
          <span>JUZTMIRRORS.IN</span><b aria-hidden>*</b>
          <time dateTime={a.publishedAt}>{date}</time>
        </div>
        {front ? <h2 className={styles.frontTitle}><Link href={"/blogs/"+a.handle}>{a.title}</Link></h2> : <h1>{a.title}</h1>}
      </header>
      <div className={styles.lead}>
        {a.image?.url && <figure>
          <Image width={1100} height={960} sizes="(max-width:700px) 90vw, 530px" priority suppressHydrationWarning src={a.image.url} alt={a.image.altText || a.title}/>
          {a.image.altText && <figcaption>{a.image.altText}</figcaption>}
        </figure>}
        <div className={styles.credit}>
          {a.authorV2?.name && <>By {a.authorV2.name} &middot; </>}
          {Math.max(1,Math.ceil(words/200))} min read
        </div>
        {a.excerpt && <p className={styles.deck}>{a.excerpt}</p>}
        {front ? <Link className={styles.more} href={"/blogs/"+a.handle}>Read the story &rarr;</Link>
          : <div className={styles.story} dangerouslySetInnerHTML={{__html:html}}/>}
      </div>
      <footer>{front ? "The studio journal" : <Link href="/blogs">&larr; All stories</Link>}<span>JUZTMIRRORS</span></footer>
    </article>
  </div>;
}
