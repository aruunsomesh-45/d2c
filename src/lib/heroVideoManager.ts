// Global video concurrency limiter (max 2 active playing videos)
const activeVideos = new Set<HTMLVideoElement>();
const MAX_CONCURRENT_VIDEOS = 2;

export function registerHeroVideo(video: HTMLVideoElement): () => void {
  const handleIntersection: IntersectionObserverCallback = (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio > 0.2) {
        if (activeVideos.size < MAX_CONCURRENT_VIDEOS) {
          activeVideos.add(video);
          video.play().catch(() => {
            // Autoplay might be gated or interrupted
          });
        }
      } else {
        if (activeVideos.has(video)) {
          video.pause();
          activeVideos.delete(video);
          // Check if any other intersecting video can play
          fillAvailableVideoSlot();
        }
      }
    }
  };

  const observer = new IntersectionObserver(handleIntersection, {
    threshold: [0, 0.2, 0.5],
  });

  observer.observe(video);

  return () => {
    observer.disconnect();
    if (activeVideos.has(video)) {
      video.pause();
      activeVideos.delete(video);
    }
  };
}

function fillAvailableVideoSlot() {
  if (activeVideos.size >= MAX_CONCURRENT_VIDEOS) return;
  const allHeroVideos = document.querySelectorAll<HTMLVideoElement>("video[data-hero-video]");
  for (let i = 0; i < allHeroVideos.length; i++) {
    const candidate = allHeroVideos[i];
    if (!activeVideos.has(candidate)) {
      const rect = candidate.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView) {
        activeVideos.add(candidate);
        candidate.play().catch(() => {});
        if (activeVideos.size >= MAX_CONCURRENT_VIDEOS) break;
      }
    }
  }
}
