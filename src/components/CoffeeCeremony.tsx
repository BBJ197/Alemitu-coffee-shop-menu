import { useEffect, useRef, useState } from "react";
import film from "../assets/ceremony/coffee.mp4";
import poster from "../assets/images/hero.webp";

// Seek past each dissolve so the selected shot is also clear when paused.
const chapters = [
  { label: "Brew", start: 0 },
  { label: "Pour", start: 5.5 },
  { label: "Roast", start: 11 },
];

export default function CoffeeCeremony() {
  const ref = useRef<HTMLVideoElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const autoplay = useRef(true);

  useEffect(() => {
    const video = ref.current;
    if (!video || !window.matchMedia) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = typeof IntersectionObserver === "undefined";
    autoplay.current = !motion.matches;

    function sync() {
      if (!video) return;
      if (visible && !document.hidden && autoplay.current) {
        // Some browsers require a tap even for silent inline playback.
        void video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    }

    function preferenceChanged() {
      if (motion.matches) autoplay.current = false;
      sync();
    }

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
          });
    observer?.observe(video);
    motion.addEventListener("change", preferenceChanged);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", preferenceChanged);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    autoplay.current = video.paused;
    if (video.paused) void video.play().catch(() => setPlaying(false));
    else video.pause();
  }

  function select(index: number) {
    const video = ref.current;
    if (!video) return;
    video.currentTime = chapters[index].start;
    setScene(index);
  }

  return (
    <>
      {!failed && (
        <div
          className="ceremony-controls"
          role="group"
          aria-label="Coffee ceremony"
        >
          <button
            type="button"
            aria-label={playing ? "Pause ceremony" : "Play ceremony"}
            onClick={toggle}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d={
                  playing
                    ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z"
                    : "M3 1.5L14 8 3 14.5z"
                }
              />
            </svg>
          </button>
          {chapters.map(({ label }, index) => (
            <button
              type="button"
              key={label}
              aria-pressed={scene === index}
              onClick={() => select(index)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="hero-scene">
        <div className="hero-photo">
          <img
            src={poster}
            width="1402"
            height="1122"
            fetchPriority="high"
            alt="Black clay jebena on a woven stand beside a floral coffee cup and burning incense"
          />
          {!failed && (
            <video
              ref={ref}
              className="ceremony-film"
              src={film}
              poster={poster}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="A jebena steaming, coffee being poured into a cup, and beans roasting over charcoal"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => setFailed(true)}
              onTimeUpdate={({ currentTarget }) => {
                const t = currentTarget.currentTime;
                setScene(t < 5.25 || t >= 16.25 ? 0 : t < 10.75 ? 1 : 2);
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}
