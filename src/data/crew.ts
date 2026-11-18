export type NameColor = "blue" | "orange" | "white";
export type AspectRatio = "4/5" | "3/4" | "1/1";

export interface CrewPerson {
  id: string;
  name: string;
  role: string;
  descriptor: string;
  image?: string;
  gradient: string;
  nameColor: NameColor;
  namePosition: {
    x: number; // percentage left (-20 to 100)
    y: number; // percentage top (-20 to 100)
  };
  nameRotation: number; // degrees
  colStart: number; // 1 to 10 (each takes 3 columns)
  aspectRatio: AspectRatio;
  parallaxFactor: number; // between -0.07 and +0.07
  offset: number; // vertical starting offset in px
  alt: string;
}

export const CREW_DATA: CrewPerson[] = [
  {
    id: "crew-1",
    name: "MAYA",
    role: "HEAD OF SURFACE DESIGN",
    descriptor: "Calibrating fluid optics & curvature angles for living spaces.",
    gradient: "from-stone-800 via-neutral-900 to-zinc-950",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    nameColor: "blue",
    namePosition: { x: -12, y: 70 },
    nameRotation: -12,
    colStart: 1,
    aspectRatio: "4/5",
    parallaxFactor: -0.06,
    offset: 0,
    alt: "Maya — Head of Surface Design at the studio",
  },
  {
    id: "crew-2",
    name: "KAI",
    role: "OPTICAL POLYMER SPECIALIST",
    descriptor: "Pioneering shatterproof clarity with zero funhouse distortion.",
    gradient: "from-neutral-900 via-stone-800 to-zinc-900",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    nameColor: "orange",
    namePosition: { x: 50, y: -10 },
    nameRotation: 9,
    colStart: 9,
    aspectRatio: "3/4",
    parallaxFactor: 0.05,
    offset: 50,
    alt: "Kai — Optical Polymer Specialist examining acrylic sheet",
  },
  {
    id: "crew-3",
    name: "LEO",
    role: "SCULPTURAL FABRICATION LEAD",
    descriptor: "Hand-finishing architectural silhouettes and precision mounts.",
    gradient: "from-zinc-900 via-neutral-850 to-stone-900",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    nameColor: "white",
    namePosition: { x: -8, y: 32 },
    nameRotation: -7,
    colStart: 2,
    aspectRatio: "1/1",
    parallaxFactor: -0.05,
    offset: -30,
    alt: "Leo — Sculptural Fabrication Lead assembling frame mount",
  },
  {
    id: "crew-4",
    name: "SORA",
    role: "COLOR & REFLECTIVE RESEARCH",
    descriptor: "Obsessed with ambient sunlight refraction and sunset glows.",
    gradient: "from-stone-900 via-zinc-900 to-neutral-950",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    nameColor: "orange",
    namePosition: { x: 45, y: 72 },
    nameRotation: 11,
    colStart: 8,
    aspectRatio: "4/5",
    parallaxFactor: 0.06,
    offset: 40,
    alt: "Sora — Color and Reflective Research measuring index values",
  },
  {
    id: "crew-5",
    name: "DEV",
    role: "CONVEX PANORAMIC ENGINEER",
    descriptor: "Transforming 160° industrial road security lenses into room art.",
    gradient: "from-neutral-900 via-stone-850 to-zinc-900",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    nameColor: "blue",
    namePosition: { x: 42, y: -12 },
    nameRotation: -9,
    colStart: 1,
    aspectRatio: "3/4",
    parallaxFactor: -0.07,
    offset: -20,
    alt: "Dev — Convex Panoramic Engineer testing wide-angle lens",
  },
  {
    id: "crew-6",
    name: "NINA",
    role: "STUDIO ARCHITECT & CURATOR",
    descriptor: "Balancing brutalist lines with luminous room reflections.",
    gradient: "from-zinc-950 via-neutral-900 to-stone-900",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
    nameColor: "white",
    namePosition: { x: -10, y: 65 },
    nameRotation: 8,
    colStart: 10,
    aspectRatio: "4/5",
    parallaxFactor: 0.07,
    offset: 45,
    alt: "Nina — Studio Architect curating gallery pieces",
  },
];
