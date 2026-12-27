import React from "react";
import { GalleryGrid, GalleryViewer } from "../gallery-page.jsx";
export function OtherMarkup({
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
          <a href={"gallery.html"} className={"back-btn"}>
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
          {"Other "}
          <span>{"Photos"}</span>
        </h1>
        {"\n    "}
        <p>
          {
            "Additional moments from training, events and association activities."
          }
        </p>
        {"\n"}
      </section>
      <div className={"gallery-buttons"}>
        {"\n    "}
        <a href={"gallery.html"} className={"gallery-btn"}>
          {"Photos"}
        </a>
        {"\n    "}
        <a href={"poomsae.html"} className={"gallery-btn"}>
          {"Poomsae Event"}
        </a>
        {"\n    "}
        <a href={"other.html"} className={"gallery-btn active"}>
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
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782673546/WhatsApp_Image_2026-06-26_at_3.13.26_PM_ztytod.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782673546/WhatsApp_Image_2026-06-26_at_3.13.26_PM_1_dgm8jk.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782673546/WhatsApp_Image_2026-06-26_at_3.13.26_PM_2_fh28bx.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782673546/WhatsApp_Image_2026-06-26_at_3.13.26_PM_3_jofsgk.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674430/WhatsApp_Image_2026-06-29_at_12.49.13_AM_12_nlcag5.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674430/WhatsApp_Image_2026-06-29_at_12.49.13_AM_13_rmvqje.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674430/WhatsApp_Image_2026-06-29_at_12.49.13_AM_vbazdq.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674429/WhatsApp_Image_2026-06-29_at_12.49.13_AM_10_urkwy3.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674429/WhatsApp_Image_2026-06-29_at_12.49.13_AM_8_fdyxbj.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674429/WhatsApp_Image_2026-06-29_at_12.49.13_AM_11_gk9afy.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674429/WhatsApp_Image_2026-06-29_at_12.49.13_AM_9_wcy2ri.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674429/WhatsApp_Image_2026-06-29_at_12.49.13_AM_7_pdbc38.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674428/WhatsApp_Image_2026-06-29_at_12.49.13_AM_6_p2mifx.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674428/WhatsApp_Image_2026-06-29_at_12.49.13_AM_5_ru2sam.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674428/WhatsApp_Image_2026-06-29_at_12.49.13_AM_4_q5deu3.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674428/WhatsApp_Image_2026-06-29_at_12.49.13_AM_3_x5zaee.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782674427/WhatsApp_Image_2026-06-29_at_12.49.13_AM_1_nqyrb0.jpg",
];
