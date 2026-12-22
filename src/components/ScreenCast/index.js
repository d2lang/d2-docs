import React, { useEffect, useRef } from "react";

export default function ScreenCast({ src, webm, poster, alt, width, height }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!window.IntersectionObserver) return;

    // Keep the demo playable with native controls if autoplay is disabled.
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let resume = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (resume && !motion.matches) {
          resume = false;
          video.play().catch(() => {});
        }
      } else if (!video.paused) {
        resume = true;
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="screenCap"
      aria-label={alt}
      poster={poster}
      width={width}
      height={height}
      style={{ width: "100%", height: "auto" }}
      preload="none"
      playsInline
      muted
      controls
      loop
    >
      <source src={webm} type="video/webm" />
      <source src={src} type="video/mp4" />
      <a href={src}>{alt}</a>
    </video>
  );
}
