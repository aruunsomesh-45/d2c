export type AspectRatio = "3/4" | "4/5" | "1/1" | "4/3";

export interface HeroTileData {
  id: string;
  title: string;
  caption: string;
  mediaType: "image" | "video";
  src: string;
  poster?: string;
  aspectRatio: AspectRatio;
  href?: string;
  blurDataURL?: string;
}

export interface HeroColumnConfig {
  id: number;
  initialOffset: number; // in pixels (or relative viewport fraction)
  speedMultiplier: number; // parallax speed factor, e.g. 0.5 to 1.12
  tiles: HeroTileData[];
}
