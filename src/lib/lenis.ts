import type Lenis from "lenis";

let globalLenis: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null): void {
  globalLenis = instance;
  if (typeof window !== "undefined") {
    (window as unknown as { __lenis?: Lenis }).__lenis = instance ?? undefined;
  }
}

export function getLenisInstance(): Lenis | null {
  if (globalLenis) return globalLenis;
  if (typeof window !== "undefined" && (window as unknown as { __lenis?: Lenis }).__lenis) {
    return (window as unknown as { __lenis: Lenis }).__lenis;
  }
  return null;
}
