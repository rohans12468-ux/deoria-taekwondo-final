import React from "react";
export function VideosMarkup({
  VideoGrid,
  images,
  index,
  onOpen,
  onChange,
  onClose,
  filter,
  onFilter,
  videos,
}) {
  return (
    <>
      <header>
        {"\n"}
        <div className={"navbar"}>
          {"\n  "}
          <a href={"index.html"} className={"logo"}>
            {"\n    "}
            <img
              src={
                "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/a56c0ac4-a6a0-4b51-a197-9ccc21ee9bd9.png"
              }
              alt={"Logo"}
            />
            {"\n    "}
            <div className={"logo-text"}>
              {"\n      "}
              <h2>{"Deoria Taekwondo"}</h2>
              {"\n      "}
              <p>{"Ravindra Kishor Shahi Sports Stadium"}</p>
              {"\n    "}
            </div>
            {"\n  "}
          </a>
          {"\n  "}
          <a href={"index.html"} className={"back-btn"}>
            <i className={"fas fa-arrow-left"}></i>
            {" Back to Home"}
          </a>
          {"\n"}
        </div>
        {"\n"}
      </header>
      <section className={"videos-hero"} id={"main-content"}>
        {"\n  "}
        <div className={"section-label"}>
          <i className={"fab fa-youtube"}></i>
          {"   Video Gallery"}
        </div>
        {"\n  "}
        <h1>
          {"Our "}
          <span>{"Videos"}</span>
        </h1>
        {"\n  "}
        <div className={"red-line"}></div>
        {"\n  "}
        <p>
          {
            "Training footage, match studies and competition highlights from Deoria."
          }
        </p>
        {"\n"}
      </section>
      <div className={"video-tabs"}>
        {"\n  "}
        <button
          type={"button"}
          className={"vtab" + (filter === "all" ? " active" : "")}
          data-cat={"all"}
          aria-pressed={filter === "all"}
          onClick={() => onFilter("all")}
        >
          <i className={"fas fa-th"} aria-hidden={"true"}></i>
          {" All Videos"}
        </button>
        {"\n  "}
        <button
          type={"button"}
          className={"vtab" + (filter === "training" ? " active" : "")}
          data-cat={"training"}
          aria-pressed={filter === "training"}
          onClick={() => onFilter("training")}
        >
          <i className={"fas fa-fist-raised"} aria-hidden={"true"}></i>
          {" Training"}
        </button>
        {"\n  "}
        <button
          type={"button"}
          className={"vtab" + (filter === "competition" ? " active" : "")}
          data-cat={"competition"}
          aria-pressed={filter === "competition"}
          onClick={() => onFilter("competition")}
        >
          <i className={"fas fa-trophy"} aria-hidden={"true"}></i>
          {" Competitions"}
        </button>
        {"\n"}
      </div>
      <section className={"videos-section"}>
        {"\n  "}
        <VideoGrid filter={filter} videos={videos} />
        {"\n"}
      </section>
      <footer>
        {"\n  "}
        <p>{"© 2026 Deoria Taekwondo Association. All rights reserved."}</p>
        {"\n  "}
        <span>{"🥋 Train · Compete · Champion"}</span>
        {"\n"}
      </footer>
    </>
  );
}
export const videos = [
  {
    id: "https://youtu.be/hJRttnp64LA?si=mP0pK6YLSkBQ-15Q",
    title: "Match Study: Yang Hui Chan vs John Kent",
    desc: "International Kyorugi match footage published by Perfect Imperfection.",
    cat: "training",
  },
  {
    id: "https://youtu.be/I0KGWROTB_Y?si=VehugEEzZIzoyze5",
    title: "Satyam vs Shivam — Junior 55 kg Bout",
    desc: "Junior 55 kg taekwondo bout featuring Satyam and Shivam in Deoria.",
    cat: "competition",
  },
  {
    id: "https://youtu.be/h6mc1cjHSnk?si=00mK_ESJ25CoQS4t",
    title: "District Taekwondo Championship — Senior Division",
    desc: "Senior division championship bout in Deoria. Original video: Martial Artist Vivek.",
    cat: "competition",
  },
  {
    id: "https://youtu.be/DVtMGnXgbfA?si=adixSd-HHAQqkkNJ",
    title: "Abhishek Kumar vs Nikhil — PSS Bout",
    desc: "Taekwondo match footage from Deoria Stadium.",
    cat: "competition",
  },
  {
    id: "https://youtu.be/DRdV5KFvjRE?si=pZWeXrroyNBRVqoj",
    title: "TFI State Championship 2025–26 — Abhishek Kumar, Senior 58 kg",
    desc: "Senior 58 kg taekwondo bout between Deoria and Lucknow.",
    cat: "competition",
  },
  {
    id: "https://youtu.be/iW4FQYlTPWo?si=VoBtbyI0jMocIwQy",
    title: "TFI State Championship 2025–26 — Abhishek Kumar vs Naveen",
    desc: "Senior 58 kg bout at the TFI State Championship.",
    cat: "competition",
  },
];
