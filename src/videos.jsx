import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { VideosMarkup, videos } from "./generated/videos.jsx";

function youtubeId(raw) {
  return raw.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1] || raw;
}
export function VideoGrid({ filter }) {
  const list =
    filter === "all" ? videos : videos.filter((v) => v.cat === filter);
  const labels = { training: "Training", competition: "Competition" };
  return (
    <div className="video-grid" id="videoGrid">
      {list.length ? (
        list.map((v) => (
          <div className="video-card" key={v.id}>
            <div className="yt-embed">
              <iframe
                src={
                  "https://www.youtube-nocookie.com/embed/" +
                  youtubeId(v.id) +
                  "?rel=0&modestbranding=1"
                }
                title={v.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
              />
            </div>
            <div className="video-info">
              <div className="video-category">
                <i className="fas fa-tag" /> &nbsp;{labels[v.cat] || v.cat}
              </div>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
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
  const read = () => {
    const cat = new URLSearchParams(location.search).get("category");
    return ["training", "competition"].includes(cat) ? cat : "all";
  };
  const [filter, setFilter] = useState(read);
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
    <VideosMarkup filter={filter} onFilter={change} VideoGrid={VideoGrid} />
  );
}
createRoot(document.getElementById("root")).render(<VideosPage />);
