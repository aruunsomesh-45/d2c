const categories = ["all", "beverage-silhouettes", "the-custom-edit", "on-repeat-artist-edition", "convex-selfie"];

export function collectionOrder<T extends {handle:string}>(items:readonly T[]) {
  const position = (item:T) => {
    const index = categories.indexOf(item.handle);
    return index === -1 ? categories.length : index;
  };
  return [...items].sort((a,b) => position(a)-position(b));
}

const featured = [
  "diet-coke-mirror",
  "instagram-custom-mirror",
  "custom-quote-convex-mirror",
  "the-weeknd-artist-edition-convex-mirror",
  "bts-artist-edition-convex-mirror",
  "sabrina-carpenter-artist-edition-convex-mirror",
];

function rank(handle: string) {
  if (handle === "classic-convex-mirror") return featured.length + 1;
  const index = featured.indexOf(handle);
  return index < 0 ? featured.length : index;
}

export function featuredOrder<T extends { handle: string }>(products: readonly T[]): T[] {
  return [...products].sort((a, b) => rank(a.handle) - rank(b.handle));
}
