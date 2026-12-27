import React from "react";
import { GalleryGrid, GalleryViewer } from "../gallery-page.jsx";
export function PoomsaeMarkup({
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
          {"Poomsae "}
          <span>{"Event"}</span>
        </h1>
        {"\n    "}
        <p>
          {
            "Photos from poomsae competitions, forms practice and related association events."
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
        <a href={"poomsae.html"} className={"gallery-btn active"}>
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
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658849/WhatsApp_Image_2026-06-28_at_7.15.57_PM_1_zqpjzv.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658847/WhatsApp_Image_2026-06-28_at_7.15.56_PM_1_rgzlz0.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658850/WhatsApp_Image_2026-06-28_at_7.15.57_PM_jxmhlc.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658846/WhatsApp_Image_2026-06-28_at_7.15.55_PM_relwlq.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658845/WhatsApp_Image_2026-06-28_at_7.15.55_PM_1_gw0snb.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658843/WhatsApp_Image_2026-06-28_at_7.15.54_PM_1_zipzsh.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658838/WhatsApp_Image_2026-06-28_at_7.15.50_PM_jdfgny.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658837/WhatsApp_Image_2026-06-28_at_7.15.49_PM_mcrhck.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658836/WhatsApp_Image_2026-06-28_at_7.15.49_PM_2_wtd31e.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658832/WhatsApp_Image_2026-06-28_at_7.15.47_PM_errpas.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658831/WhatsApp_Image_2026-06-28_at_7.15.46_PM_zv6ne6.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658829/WhatsApp_Image_2026-06-28_at_7.15.45_PM_poqfvu.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658826/WhatsApp_Image_2026-06-28_at_7.15.44_PM_1_whbpyh.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658647/WhatsApp_Image_2026-06-28_at_3.48.52_PM_laoanz.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658646/WhatsApp_Image_2026-06-28_at_3.48.52_PM_1_qf21o0.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658646/WhatsApp_Image_2026-06-28_at_3.48.51_PM_uc1ms1.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658645/WhatsApp_Image_2026-06-28_at_3.48.51_PM_1_rqkigp.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658644/WhatsApp_Image_2026-06-28_at_3.48.50_PM_ra6qeh.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658459/WhatsApp_Image_2026-06-28_at_3.48.51_PM_hczoo6.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658438/WhatsApp_Image_2026-06-28_at_3.48.50_PM_vavvie.jpg",
  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782658380/WhatsApp_Image_2026-06-28_at_7.15.32_PM_apd2ai.jpg",
];
