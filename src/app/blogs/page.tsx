import Link from "next/link";
import { journal } from "./journal";
import { Newspaper } from "./Newspaper";
import styles from "./paper.module.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title:"The Mirror Post | JUZTMIRRORS",
  description:"Room ideas, mirror styling guides and stories from JUZTMIRRORS.",
  alternates:{canonical:"/blogs"}
};

export default async function BlogsPage(){
  const [lead,...rest] = await journal();
  if (!lead) return <section className={styles.empty}><h1>The Mirror Post</h1><p>Our first edition is on its way.</p><Link href="/collections/all">Explore mirrors &rarr;</Link></section>;
  return <>
    <Newspaper article={lead} front/>
    {rest.length>0 && <section className={styles.archive}>
      <h2>Earlier editions</h2>
      {rest.map(a=><Link key={a.id} href={"/blogs/"+a.handle}>{a.title} &rarr;</Link>)}
    </section>}
  </>;
}
