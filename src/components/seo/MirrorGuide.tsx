import Link from "next/link";
import { pageCopy } from "@/lib/seo/pages";

const advice: Record<string, string> = {
  "all":"Choose a flat mirror for a familiar reflection. A convex mirror shows more of your surroundings, so it works well for a group selfie.",
  "convex-selfie":"Outline each diameter on the wall with paper. Stand where you will take the photo and check which size leaves enough room for the frame.",
  "the-custom-edit":"For an Instagram preview, use a public profile link. If the profile photo is unavailable, upload your own picture. You can also add a caption.",
  "beverage-silhouettes":"Mark out 32 × 16 inches on a narrow wall and check the background from your usual camera position. Avoid placing a bright window directly behind you.",
  "on-repeat-artist-edition":"Look for XO hearts on The Weeknd design, purple album references on BTS and cherries on Sabrina Carpenter. Each design has an 18-inch convex surface.",
  "diet-coke-mirror":"Tape a 32-inch tall, 16-inch wide outline beside the wardrobe. Open the door fully and check the clearance before you choose your spot.",
  "instagram-custom-mirror":"Paste a public Instagram profile link and select Generate Mirror. If the photo does not load, upload your own. Check the handle and caption before adding the design to your bag.",
  "custom-quote-convex-mirror":"Try a short phrase on paper first. Read it from the distance you use for selfies, then pick a rim colour that contrasts with your wall.",
  "classic-convex-mirror":"Try the 12-inch mirror above a desk at seated eye level. For standing selfies, check the reflection from your usual camera height before mounting.",
  "the-weeknd-artist-edition-convex-mirror":"The red rim brings together XO hearts and cassette tapes. Leave space around the mirror so the details stay visible beside your speakers.",
  "bts-artist-edition-convex-mirror":"Look for references to Wings, Map of the Soul and Proof around the purple rim. A plain wall makes the small details easier to see.",
  "sabrina-carpenter-artist-edition-convex-mirror":"The cherry and kiss motifs sit around the edge of the mirror. Try it above a vanity with enough space for the full 18-inch circle.",
};

export function MirrorGuide({path}: {path:string}) {
  const copy = pageCopy(path);
  const detail = advice[path.split("/").pop() || ""];
  if (!copy || !detail) return null;
  const related = pageCopy(copy.link);
  return <section className="mx-auto max-w-3xl px-6 py-12 text-center text-[#1B1717]">
    <h2 className="font-serif text-2xl sm:text-3xl">{copy.subheading}</h2>
    {"question" in copy && typeof copy.question === "string" && <p className="mt-4 font-semibold">{copy.question}</p>}
    <p className="mt-3 text-base leading-relaxed">{detail}</p>
    <Link className="mt-5 inline-block text-[#810100] underline underline-offset-4" href={copy.link}>
      {related?.heading || "Explore mirrors"}
    </Link>
  </section>;
}
