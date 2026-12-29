import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  SiteHeader,
  Hero,
  Ticker,
  About,
  Coach,
  President,
  TrainingRange,
  Websites,
  Contact,
  Footer,
  aboutSlides,
} from "./generated/index.jsx";
import { ProgramModal, ScrollTop, usePageEffects } from "./components.jsx";
import { Chat } from "./chat.jsx";
import { supabase } from "./lib/supabase.js";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false),
    [program, setProgram] = useState(null),
    [heroImage, setHeroImage] = useState(null);
  const trigger = useRef(null);
  usePageEffects();
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "home_hero_image")
      .maybeSingle()
      .then(({ data }) => {
        if (alive && data?.value?.url) setHeroImage(data.value.url);
      });
    return () => {
      alive = false;
    };
  }, []);
  const closeProgram = useCallback(() => {
    setProgram(null);
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const click = (e) => {
      if (
        !e.target.closest("#menuBtn") &&
        (!e.target.closest("#navLinks") || e.target.closest("a"))
      )
        setMenuOpen(false);
    };
    const key = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        document.getElementById("menuBtn")?.focus();
      }
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, [menuOpen]);
  useEffect(() => {
    document.getElementById("navLinks")?.classList.toggle("active", menuOpen);
  }, [menuOpen]);
  const openProgram = (key, element) => {
    trigger.current = element;
    setProgram(key);
  };
  return (
    <>
      <a className="skip-link" href="#home">
        Skip to content
      </a>
      <SiteHeader
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((v) => !v)}
      />
      <Hero heroImage={heroImage} />
      <Ticker />
      <About />
      <ProgramModal program={program} onClose={closeProgram} />
      <Coach />
      <President />
      <TrainingRange onProgram={openProgram} />
      <Websites />
      <Contact />
      <Footer />
      <ScrollTop />
      <Chat />
    </>
  );
}
createRoot(document.getElementById("root")).render(<Home />);
