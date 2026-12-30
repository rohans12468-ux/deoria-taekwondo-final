import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { VideosMarkup, videos as builtInVideos } from "./generated/videos.jsx";
import { supabase } from "./lib/supabase.js";
import { parseVideoLink } from "./lib/video-links.js";

export function VideoGrid({ filter, videos }) {
  const list =
    filter === "all" ? videos : videos.filter((v) => v.cat === filter);
  const labels = { training: "Training", competition: "Competition" };
  return (
    <div className="video-grid" id="videoGrid">
      {list.length ? (
        list.map((v) => (
          <div className="video-card" key={v.id}>
            <div className={`yt-embed${v.platform === "instagram" ? " instagram-embed" : ""}`}>
              <iframe
                src={parseVideoLink(v.source_url || v.id).embedUrl}
                title={v.title}
                allow={v.platform === "instagram" ? "" : "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"}
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
              />
            </div>
            <div className="video-info">
              <div className="video-category">
                <i className={`fab ${v.platform === "instagram" ? "fa-instagram" : "fa-youtube"}`} /> &nbsp;{labels[v.cat] || v.cat} · {v.platform === "instagram" ? "Instagram" : "YouTube"}
              </div>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
              <a className="video-source-link" href={parseVideoLink(v.source_url || v.id).sourceUrl} target="_blank" rel="noopener noreferrer">
                Open on {v.platform === "instagram" ? "Instagram" : "YouTube"} <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
              </a>
            </div>
          </div>
        ))
      ) : (
        <div className="empty-state" style={{ gridColumn: "1/-1" }}>
          <i className="fab fa-youtube" />
          <h3>No videos in this category yet</h3>
          <p>Check back soon — more content is on its way!</p>
        </div>
      )}
    </div>
  );
}
function VideosPage() {
  const [videoItems, setVideoItems] = useState(builtInVideos.map((video) => ({ ...video, source_url: video.id, platform: "youtube" })));
  const read = () => {
    const cat = new URLSearchParams(location.search).get("category");
    return ["training", "competition"].includes(cat) ? cat : "all";
  };
  const [filter, setFilter] = useState(read);
  useEffect(() => {
    let alive = true;
    async function loadVideos() {
      if (!supabase) return;
      const { data, error } = await supabase.from("site_videos").select("id, platform, source_url, title, description, category").eq("is_published", true).order("position", { ascending: true }).order("created_at", { ascending: false });
      if (!alive || error) return;
      setVideoItems((data || []).map((video) => ({ id: video.id, source_url: video.source_url, platform: video.platform, title: video.title, desc: video.description, cat: video.category })));
    }
    loadVideos();
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    const pop = () => setFilter(read());
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const change = (cat) => {
    setFilter(cat);
    const url = new URL(location.href);
    if (cat === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", cat);
    history.replaceState(null, "", url);
  };
  return (
    <VideosMarkup filter={filter} onFilter={change} VideoGrid={VideoGrid} videos={videoItems} />
  );
}
createRoot(document.getElementById("root")).render(<VideosPage />);
