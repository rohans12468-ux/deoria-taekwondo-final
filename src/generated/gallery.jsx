import React from "react";
import { GalleryGrid, GalleryViewer } from "../gallery-page.jsx";
export function GalleryMarkup({
  images,
  index,
  onOpen,
  onChange,
  onClose,
  filter,
  onFilter,
}) {
  return (
    <>
      <header>
        {"\n    "}
        <div className={"navbar"}>
          {"\n        "}
          <div className={"logo"}>
            {"\n            "}
            <img
              src={
                "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/a56c0ac4-a6a0-4b51-a197-9ccc21ee9bd9.png"
              }
              alt={"Logo"}
            />
            {"\n            "}
            <h2>{"Deoria Taekwondo"}</h2>
            {"\n        "}
          </div>
          {"\n        "}
          <a href={"index.html"} className={"back-btn"}>
            {"\n            "}
            <i className={"fas fa-arrow-left"}></i>
            {" Back\n        "}
          </a>
          {"\n    "}
        </div>
        {"\n"}
      </header>
      <section className={"gallery-hero"} id={"main-content"}>
        {"\n    "}
        <h1>
          {"Training "}
          <span>{"Gallery"}</span>
        </h1>
        {"\n    "}
        <p>
          {
            "Explore moments from training sessions, championships, medal ceremonies and association events."
          }
        </p>
        {"\n"}
      </section>
      <div className={"gallery-buttons"}>
        {"\n    "}
        <a href={"gallery.html"} className={"gallery-btn active"}>
          {"Photos"}
        </a>
        {"\n    "}
        <a href={"poomsae.html"} className={"gallery-btn"}>
          {"Poomsae Event"}
        </a>
        {"\n    "}
        <a href={"other.html"} className={"gallery-btn"}>
          {"Other Photos"}
        </a>
        {"\n"}
      </div>
      <section className={"gallery-section"}>
        {"\n    "}
        <GalleryGrid images={images} onOpen={onOpen} />
        {"\n"}
      </section>
      <GalleryViewer
        images={images}
        index={index}
        onChange={onChange}
        onClose={onClose}
      />
      <footer>
        {"\n    "}
        <p>{"© 2026 Deoria Taekwondo Association. All rights reserved."}</p>
        {"\n"}
      </footer>
    </>
  );
}
export const images = [
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461410/015_nt9izn.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461358/011_sknfhp.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461319/010_ubs2lf.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461281/09_qutknt.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461241/08_lcvyvl.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461204/07_i7d7ei.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461168/06_hgcxyn.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461130/05_awoz0c.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461091/04_vwyuut.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461047/03_h4xn8c.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782461004/02_ulhqb1.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782460966/01_sbfzjf.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782460741/dm2_wkrogo.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782460705/dm_i5luso.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782459605/prize2_oavxgv.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782459559/prize1_zdhtdp.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782459516/hall2_vr5kls.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782459436/hall1_afrgh6.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782457411/18_vqgyru.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782457548/WhatsApp_Image_2026-06-15_at_7.01.04_ikewn8.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782458056/abhishek_sedzrp.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782457855/WhatsApp_Image_2026-06-26_at_12.38.58_PM_hmxxew.jpg",
];
