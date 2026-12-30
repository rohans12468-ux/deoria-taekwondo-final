import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function useScrollTop() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 400);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return scrolled;
}
export function ScrollTop({ standalone = false }) {
  const visible = useScrollTop();
  return (
    <button
      type="button"
      id={standalone ? "scrollTopBtn" : "scrollTop"}
      className={
        standalone ? `scroll-top-btn${visible ? " show" : ""}` : "scroll-top"
      }
      style={standalone ? undefined : { display: visible ? "flex" : "none" }}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <i className="fas fa-arrow-up" aria-hidden="true" />
    </button>
  );
}
export function usePageEffects() {
  useEffect(() => {
    const header = document.getElementById("header");
    const scroll = () =>
      header?.classList.toggle("scrolled", window.scrollY > 60);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const elements = [
      ...document.querySelectorAll(".reveal,.reveal-left,.reveal-right"),
    ];
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) =>
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add("visible");
                  observer.unobserve(entry.target);
                }
              }),
            { threshold: 0.12 },
          )
        : null;
    elements.forEach((el) =>
      observer ? observer.observe(el) : el.classList.add("visible"),
    );
    const range = document.getElementById("training-video-range");
    const background = range?.querySelector(".video-range-background");
    const video = range?.querySelector("video");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!range || !background) return;
      const rect = range.getBoundingClientRect();
      const top = Math.max(0, rect.top);
      const height = Math.max(
        0,
        Math.min(window.innerHeight, rect.bottom) - top,
      );
      background.style.top = `${top}px`;
      background.style.height = `${height}px`;
      background.style.opacity = height ? "1" : "0";
      if (height && !motion.matches) video?.play().catch(() => {});
      else video?.pause();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize =
      range && "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    if (range) {
      resize?.observe(range);
      update();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      motion.addEventListener("change", schedule);
    }
    return () => {
      observer?.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      video?.pause();
    };
  }, []);
}
export function AboutSlideshow({ slides }) {
  const [index, setIndex] = useState(0),
    [previous, setPrevious] = useState(-1),
    [paused, setPaused] = useState(false);
  const animating = useRef(false),
    timeout = useRef(),
    touch = useRef({ x: 0, y: 0 });
  const reduced = useRef(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!slides.length) return;
    setIndex((current) => Math.min(current, slides.length - 1));
    setPrevious(-1);
    animating.current = false;
    clearTimeout(timeout.current);
  }, [slides.length]);
  const go = (next) => {
    if (animating.current) return;
    const target = (next + slides.length) % slides.length;
    if (target === index) return;
    animating.current = true;
    setPrevious(index);
    setIndex(target);
    timeout.current = setTimeout(() => {
      setPrevious(-1);
      animating.current = false;
    }, 900);
  };
  useEffect(() => {
    if (paused || reduced.current) return;
    const timer = setInterval(() => go(index + 1), 10000);
    return () => clearInterval(timer);
  }, [index, paused]);
  useEffect(() => () => clearTimeout(timeout.current), []);
  return (
    <div
      className="about-slideshow"
      id="aboutSlideshow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="slide-counter" id="slideCounter">
        {String(index + 1).padStart(2, "0")} /{" "}
        {String(slides.length).padStart(2, "0")}
      </div>
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          className={`about-slide${i === index ? " active" : ""}${i === previous ? " exit" : ""}`}
          data-label={slide.label}
          data-sub={slide.sub}
          aria-hidden={i !== index}
        >
          <img src={slide.src} alt={slide.alt} />
          <div className="slide-caption">
            <span>{slide.sub}</span>
            <h4>{slide.label}</h4>
          </div>
        </div>
      ))}
      <div className="slide-arrows">
        <button
          type="button"
          id="slidePrev"
          className="slide-arrow-btn"
          aria-label="Previous photo"
          onClick={() => go(index - 1)}
        >
          <i className="fas fa-chevron-left" aria-hidden="true" />
        </button>
        <button
          type="button"
          id="slideNext"
          className="slide-arrow-btn"
          aria-label="Next photo"
          onClick={() => go(index + 1)}
        >
          <i className="fas fa-chevron-right" aria-hidden="true" />
        </button>
      </div>
      <div className="slide-dots" id="slideDots">
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            className={`slide-dot-v${i === index ? " active" : ""}`}
            aria-label={`Show photo ${i + 1}: ${s.label}`}
            aria-pressed={i === index}
            onClick={() => go(i)}
          >
            <div
              key={`${index}-${i}`}
              className="dot-fill"
              style={
                i === index && !reduced.current && !paused
                  ? { height: "100%", transition: "height 8s linear" }
                  : undefined
              }
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function HomeGallery({ images }) {
  const [index, setIndex] = useState(0),
    [mobile, setMobile] = useState(window.innerWidth < 768),
    [opened, setOpened] = useState(false);
  const touch = useRef({ x: 0, y: 0 }),
    suppressSwipeClick = useRef(false),
    trigger = useRef(null);
  const move = (delta) =>
    setIndex((i) => (i + delta + images.length) % images.length);
  useEffect(() => {
    const resize = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    if (!opened) return;
    const key = (e) => {
      if (e.key === "Escape") setOpened(false);
      if (e.key === "Tab") {
        e.preventDefault();
        document.getElementById("imgLightboxClose")?.focus();
      }
    };
    document.addEventListener("keydown", key);
    document.body.classList.add("lightbox-open");
    document.getElementById("imgLightboxClose")?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      document.body.classList.remove("lightbox-open");
      trigger.current?.focus();
    };
  }, [opened]);
  const width = mobile ? 220 : 280,
    height = mobile ? 340 : 420,
    radius = mobile ? 340 : 480;
  return (
    <>
      <div
        className="gallery-3d-wrap"
        id="gallery3d"
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          suppressSwipeClick.current = false;
        }}
        onTouchEnd={(e) => {
          const dx = touch.current.x - e.changedTouches[0].clientX;
          const dy = touch.current.y - e.changedTouches[0].clientY;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            suppressSwipeClick.current = true;
            move(dx > 0 ? 1 : -1);
            window.setTimeout(() => { suppressSwipeClick.current = false; }, 450);
          }
        }}
      >
        <div
          className="gallery-3d-track"
          id="galleryTrack"
          style={{ width, height }}
        >
          {images.map((img, i) => {
            const theta = (360 / images.length) * (i - index),
              rad = (theta * Math.PI) / 180,
              visible =
                Math.abs(i - index) <= 2 ||
                Math.abs(i - index) >= images.length - 2;
            return (
              <div
                key={img.src}
                className="gallery-3d-slide"
                role="button"
                tabIndex={visible ? 0 : -1}
                aria-hidden={!visible}
                aria-label={`View ${img.label}`}
                style={{
                  width,
                  height,
                  transform: `translateX(${Math.sin(rad) * radius}px) translateZ(${Math.cos(rad) * radius - radius}px) rotateY(${-theta}deg) scale(${i === index ? 1 : 0.75})`,
                  opacity: visible ? 1 : 0,
                  filter: `blur(${i === index ? 0 : 2}px) brightness(${i === index ? 1 : 0.6})`,
                  zIndex: i === index ? 5 : 1,
                  border:
                    i === index
                      ? "1px solid rgba(240,180,41,0.4)"
                      : "1px solid rgba(255,255,255,0.07)",
                }}
                onClick={(e) => {
                  if (suppressSwipeClick.current) {
                    suppressSwipeClick.current = false;
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  if (i === index) {
                    trigger.current = e.currentTarget;
                    setOpened(true);
                  } else setIndex(i);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.currentTarget.click();
                  }
                }}
              >
                <img src={img.src} alt={img.label} loading="lazy" />
                <div className="slide-label">
                  <h4>{img.label}</h4>
                  <p>{img.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="gallery-nav">
        <div
          className="gallery-arrow"
          id="galleryPrev"
          role="button"
          tabIndex="0"
          aria-label="Previous photo"
          onClick={() => move(-1)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              move(-1);
            }
          }}
        >
          <i className="fas fa-chevron-left" />
        </div>
        <div className="gallery-dots" id="galleryDots">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              className={`gallery-dot${i === index ? " active" : ""}`}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <div
          className="gallery-arrow"
          id="galleryNext"
          role="button"
          tabIndex="0"
          aria-label="Next photo"
          onClick={() => move(1)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              move(1);
            }
          }}
        >
          <i className="fas fa-chevron-right" />
        </div>
      </div>
      {createPortal(
        <div
          className={`img-lightbox${opened ? " active" : ""}`}
          id="imgLightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          aria-hidden={!opened}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpened(false);
          }}
        >
          <button
            type="button"
            className="img-lightbox-close"
            id="imgLightboxClose"
            aria-label="Close image"
            onClick={() => setOpened(false)}
          >
            &times;
          </button>
          <img
            id="imgLightboxPhoto"
            src={opened ? images[index].src : undefined}
            alt={opened ? images[index].label : "Enlarged gallery photo"}
          />
        </div>,
        document.body,
      )}
    </>
  );
}

const programs = {
  kyorugi: {
    icon: "fa-fist-raised",
    tag: "Sparring · Kyorugi",
    title: "Kyorugi Sparring",
    desc: "Olympic-style full-contact sparring where students learn real-time distancing, footwork and scoring technique under competition rules. Training moves from controlled drills to live sparring as skill and control develop.",
    points: [
      "Footwork, distancing & guard fundamentals",
      "Scoring kicks: roundhouse, side, back & spin kicks",
      "Counter-attacking and defensive strategy",
      "Protective gear (hogu, headgear) sparring practice",
      "Competition rules, refereeing & match simulation",
    ],
  },
  poomsae: {
    icon: "fa-fire",
    tag: "Forms · Poomsae",
    title: "Poomsae Forms",
    desc: "A structured journey through the official Taeguek and Black Belt (Yudanja) forms, building balance, precision, breathing control and stance work — the technical backbone of every Taekwondo practitioner.",
    points: [
      "Taeguek 1–8 progression for colour belts",
      "Black belt forms: Koryo, Keumgang, Taebaek & beyond",
      "Stance accuracy, rhythm & breath control",
      "Power, balance and technical precision drills",
      "Preparation for grading and Poomsae competitions",
    ],
  },
  selfdefense: {
    icon: "fa-shield-halved",
    tag: "Practical Training",
    title: "Self Defense",
    desc: "Practical, real-world self-defense built on Taekwondo fundamentals — designed to build situational awareness, quick reactions and the confidence to protect yourself in everyday situations.",
    points: [
      "Grip & grab escapes for common real-life scenarios",
      "Strikes, blocks and close-range techniques",
      "Situational awareness and de-escalation basics",
      "Confidence and reaction-time building drills",
      "Practical sessions for both kids and adults",
    ],
  },
};
export function ProgramModal({ program, onClose }) {
  const data = programs[program],
    close = useRef(null);
  useEffect(() => {
    if (!data) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    close.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const controls = [
          ...document.querySelectorAll("#progModal button,#progModal a[href]"),
        ];
        if (e.shiftKey && document.activeElement === controls[0]) {
          e.preventDefault();
          controls.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === controls.at(-1)) {
          e.preventDefault();
          controls[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", key);
    };
  }, [data, onClose]);
  return (
    <div
      className={`prog-modal-overlay${data ? " open" : ""}`}
      id="progModalOverlay"
      aria-hidden={!data}
      inert={!data}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="prog-modal"
        id="progModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="progModalTitle"
      >
        <button
          type="button"
          className="prog-modal-close"
          id="progModalClose"
          ref={close}
          aria-label="Close program details"
          onClick={onClose}
        >
          <i className="fas fa-times" aria-hidden="true" />
        </button>
        <div className="prog-icon" id="progModalIcon">
          <i className={`fas ${data?.icon || "fa-fist-raised"}`} />
        </div>
        <span className="prog-modal-tag" id="progModalTag">
          {data?.tag || "Program"}
        </span>
        <h3 id="progModalTitle">{data?.title || "Kyorugi Sparring"}</h3>
        <p className="prog-modal-desc" id="progModalDesc">
          {data?.desc}
        </p>
        <div className="prog-modal-list" id="progModalList">
          {data?.points.map((p) => (
            <div key={p}>
              <i className="fas fa-check" />
              <span>{p}</span>
            </div>
          ))}
        </div>
        <a href="#contact" className="btn" id="progModalCta" onClick={onClose}>
          <i className="fas fa-arrow-right" /> Enquire About This Program
        </a>
      </div>
    </div>
  );
}
