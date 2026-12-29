import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ScrollTop } from "./components.jsx";
import { supabase } from "./lib/supabase.js";

export function GalleryGrid({ images, onOpen }) {
  return (
    <div className="gallery-grid" id="galleryGrid">
      {images.map((url, i) => (
        <div
          key={url}
          className="gallery-card"
          data-index={i}
          role="button"
          tabIndex={0}
          aria-label={"Open photo " + (i + 1)}
          onClick={(e) => onOpen(i, e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen(i, e.currentTarget);
            }
          }}
        >
          <img src={url} alt={"Gallery Image " + (i + 1)} loading="lazy" />
          <div className="gallery-overlay">
            <h3>Deoria Taekwondo</h3>
          </div>
        </div>
      ))}
    </div>
  );
}
export function GalleryViewer({ images, index, onChange, onClose }) {
  const popup = useRef(null),
    close = useRef(null),
    touch = useRef([0, 0]);
  const [fullscreen, setFullscreen] = useState(false),
    [changing, setChanging] = useState(false);
  const open = index !== null;
  const move = (delta) =>
    onChange((i) => (i + delta + images.length) % images.length);
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("lightbox-open");
    close.current?.focus();
    return () => document.body.classList.remove("lightbox-open");
  }, [open]);
  useEffect(() => {
    if (!open) return;
    setChanging(true);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setChanging(false));
    });
    for (const i of [index + 1, index - 1]) {
      const img = new Image();
      img.src = images[(i + images.length) % images.length];
    }
    return () => cancelAnimationFrame(frame);
  }, [index, open, images]);
  useEffect(() => {
    const sync = () =>
      setFullscreen(
        document.fullscreenElement === popup.current ||
          document.webkitFullscreenElement === popup.current,
      );
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        e.preventDefault();
        move(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(-1);
      }
      if (e.key === "Tab") {
        const controls = [...popup.current.querySelectorAll("button")];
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
    return () => document.removeEventListener("keydown", key);
  }, [open, onClose]);
  async function toggle() {
    try {
      if (fullscreen) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else document.webkitExitFullscreen?.();
      } else if (popup.current.requestFullscreen)
        await popup.current.requestFullscreen();
      else popup.current.webkitRequestFullscreen?.();
    } catch {}
  }
  const closeViewer = () => {
    if (document.fullscreenElement === popup.current)
      document.exitFullscreen().catch(() => {});
    else if (document.webkitFullscreenElement === popup.current)
      document.webkitExitFullscreen?.();
    onClose();
  };
  return (
    <div
      className={"popup" + (open ? " active" : "")}
      id="popup"
      ref={popup}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      aria-hidden={!open}
      tabIndex={-1}
      inert={!open}
      onClick={(e) => {
        if (
          e.target === e.currentTarget ||
          e.target.classList.contains("popup-inner")
        )
          closeViewer();
      }}
      onTouchStart={(e) =>
        (touch.current = [
          e.changedTouches[0].clientX,
          e.changedTouches[0].clientY,
        ])
      }
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current[0],
          dy = e.changedTouches[0].clientY - touch.current[1];
        if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy))
          move(dx < 0 ? 1 : -1);
      }}
    >
      <button
        type="button"
        className="close-btn"
        id="closeBtn"
        ref={close}
        aria-label="Close photo viewer"
        onClick={closeViewer}
      >
        &times;
      </button>
      <button
        type="button"
        className="viewer-fullscreen"
        id="fullscreenBtn"
        aria-label={fullscreen ? "Exit full screen" : "Enter full screen"}
        title={fullscreen ? "Exit full screen" : "Enter full screen"}
        onClick={toggle}
      >
        <i
          className={"fas " + (fullscreen ? "fa-compress" : "fa-expand")}
          aria-hidden="true"
        />
      </button>
      <button
        type="button"
        className="nav-btn prev"
        id="prevBtn"
        aria-label="Previous photo"
        onClick={() => move(-1)}
      >
        <i className="fas fa-chevron-left" aria-hidden="true" />
      </button>
      <div className="popup-inner">
        <img
          className={changing ? "changing" : ""}
          id="popupImg"
          src={open ? images[index] : undefined}
          alt={
            open
              ? "Taekwondo gallery photo " +
                (index + 1) +
                " of " +
                images.length
              : "Gallery Image"
          }
        />
      </div>
      <button
        type="button"
        className="nav-btn next"
        id="nextBtn"
        aria-label="Next photo"
        onClick={() => move(1)}
      >
        <i className="fas fa-chevron-right" aria-hidden="true" />
      </button>
      <div className="img-counter" id="imgCounter">
        {(index ?? 0) + 1} / {images.length}
      </div>
    </div>
  );
}
export function mountGallery(Markup, defaultImages, category) {
  function GalleryPage() {
    const [images, setImages] = useState(defaultImages),
      [index, setIndex] = useState(null),
      trigger = useRef(null);
    useEffect(() => {
      if (!supabase) return;
      let alive = true;
      supabase
        .from("site_photos")
        .select("image_url")
        .eq("category", category)
        .eq("is_published", true)
        .order("position", { ascending: true })
        .order("created_at", { ascending: false })
        .then(({ data, error }) => {
          if (alive && !error && data?.length) setImages(data.map((row) => row.image_url));
        });
      return () => {
        alive = false;
      };
    }, []);
    const close = React.useCallback(() => {
      setIndex(null);
      requestAnimationFrame(() => trigger.current?.focus());
    }, []);
    return (
      <>
        <Markup
          images={images}
          index={index}
          onOpen={(i, el) => {
            trigger.current = el;
            setIndex(i);
          }}
          onChange={setIndex}
          onClose={close}
        />
        <ScrollTop standalone />
      </>
    );
  }
  createRoot(document.getElementById("root")).render(<GalleryPage />);
}
