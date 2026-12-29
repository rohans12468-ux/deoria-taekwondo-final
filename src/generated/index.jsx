import React from "react";
import { AboutSlideshow, HomeGallery } from "../components.jsx";
export function SiteHeader({ onToggleMenu, menuOpen }) {
  return (
    <>
      <header id={"header"} data-react-header="true">
        {"\n"}
        <div className={"navbar"}>
          {"\n  "}
          <div className={"logo"}>
            {"\n    "}
            <img
              src={
                "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782634605/a56c0ac4-a6a0-4b51-a197-9ccc21ee9bd9_ptiuvb.png"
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
          </div>
          {"\n  "}
          <nav
            className={"nav-links" + (menuOpen ? " active" : "")}
            id={"navLinks"}
            aria-label={"Primary navigation"}
            data-react-nav="true"
          >
            {"\n    "}
            <a href={"#home"}>{"Home"}</a>
            {"\n    "}
            <a href={"#about"}>{"About"}</a>
            {"\n    "}
            <a href={"#coach"}>{"Coach"}</a>
            {"\n    "}
            <a href={"gallery.html"}>{"Gallery"}</a>
            {"\n    "}
            <a href={"#programs"}>{"Programs"}</a>
            {"\n    "}
            <a href={"videos.html"}>{"Videos"}</a>
            {"\n    "}
            <a href={"#contact"}>{"Contact"}</a>
            <details className={"nav-account"}>
              <summary>Login <i className={"fas fa-chevron-down"} aria-hidden="true" /></summary>
              <div className={"nav-account-menu"}>
                <a href={"admin.html"}>Admin login</a>
                <a href={"student.html"}>Student login</a>
                <a href={"student.html?mode=signup"}>New student · Sign up</a>
              </div>
            </details>
            {"\n  "}
          </nav>
          {"\n  "}
          <a href={"#contact"} className={"nav-cta"}>
            {"Join Now"}
          </a>
          {"\n  "}
          <button
            className={"mobile-toggle"}
            id={"menuBtn"}
            type={"button"}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={"navLinks"}
            onClick={onToggleMenu}
          >
            <i className={menuOpen ? "fas fa-times" : "fas fa-bars"}></i>
          </button>
          {"\n"}
        </div>
        {"\n"}
      </header>
    </>
  );
}
export function Hero({ onToggleMenu, onProgram, onCloseProgram, program, heroImage }) {
  return (
    <>
      <section className={"hero"} id={"home"}>
        {"\n  "}
        <div className={"hero-image"} aria-hidden={"true"} style={heroImage ? { backgroundImage: `url("${heroImage}")` } : undefined}></div>
        {"\n  "}
        <div className={"hero-overlay"}></div>
        {"\n  "}
        <div className={"hero-scan"}></div>
        {"\n  "}
        <div className={"hero-content"}>
          {"\n    "}
          <div className={"hero-badge"}>
            {"🥋   Taekwondo training in Deoria, Uttar Pradesh"}
          </div>
          {"\n    "}
          <h1>
            {"TRAIN"}
            <br />
            {"LIKE A "}
            <span className={"outline"}>{"CHAM"}</span>
            <span className={"red"}>{"PION"}</span>
          </h1>
          {"\n    "}
          <p className={"hero-sub"}>
            {
              "Official Deoria Taekwondo Association — Modern style training, discipline, self-defense, fitness and championship preparation under Coach Girish Singh."
            }
          </p>
          {"\n    "}
          <div
            className={"hero-experience"}
            aria-label={"More than 25 years serving Deoria"}
          >
            {"\n      "}
            <span className={"hero-experience-number"}>{"25+"}</span>
            {"\n      "}
            <span className={"hero-experience-copy"}>
              {"\n        "}
              <strong>{"YEARS OF EXPERIENCE"}</strong>
              {"\n        "}
              <span>{"Serving the Deoria community through Taekwondo"}</span>
              {"\n      "}
            </span>
            {"\n    "}
          </div>
          {"\n    "}
          <div className={"hero-btns"}>
            {"\n      "}
            <a href={"#contact"} className={"btn"}>
              <i className={"fas fa-fist-raised"}></i>
              {" Begin Your Journey"}
            </a>
            {"\n      "}
            <a href={"videos.html"} className={"btn btn-outline"}>
              <i className={"fas fa-play"}></i>
              {" Explore Videos"}
            </a>
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n  "}
        <div className={"hero-stats"}>
          {"\n    "}
          <div className={"hero-stat-pill"}>
            <div>
              <h3>{"500+"}</h3>
              <p>{"Championship medals"}</p>
            </div>
          </div>
          {"\n  "}
        </div>
        {"\n  "}
        <div className={"hero-scroll"}>
          {"\n    "}
          <span>{"Scroll"}</span>
          {"\n    "}
          <div className={"scroll-line"}></div>
          {"\n  "}
        </div>
        {"\n"}
      </section>
    </>
  );
}
export function Ticker({ onToggleMenu, onProgram, onCloseProgram, program }) {
  return (
    <>
      <div className={"stats-ticker"}>
        {"\n  "}
        <div className={"ticker-track"} id={"ticker"}>
          {"\n    "}
          <span className={"ticker-item"}>{"🥋 Kyorugi sparring"}</span>
          {"\n    "}
          <span className={"ticker-item"}>{"⚡ Poomsae forms"}</span>
          {"\n    "}
          <span className={"ticker-item"}>{"💪 Fitness training"}</span>
          {"\n    "}
          <span className={"ticker-item"}>{"🛡️ Self-defense"}</span>
          {"\n  "}
        </div>
        {"\n"}
      </div>
    </>
  );
}
export function About({ onToggleMenu, onProgram, onCloseProgram, program, slides = aboutSlides }) {
  return (
    <>
      <section className={"about reveal"} id={"about"}>
        {"\n"}
        <div className={"container"}>
          {"\n  "}
          <div className={"about-grid"}>
            {"\n\n    "}
            {"\n    "}
            <div className={"about-img-wrap reveal-left"}>
              {"\n      "}
              <div className={"about-img-frame"}></div>
              {"\n\n      "}
              <AboutSlideshow slides={slides} />
              {"\n\n      "}
              {"\n      "}
              <div className={"about-img-badge"}>
                {"\n        "}
                <h3>{"Train"}</h3>
                {"\n        "}
                <p>{"DISCIPLINE · SKILL · CONFIDENCE"}</p>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            {"\n\n    "}
            <div className={"reveal-right"}>
              {"\n      "}
              <div className={"section-title"}>
                {"\n        "}
                <div className={"section-label"}>
                  <i className={"fas fa-circle-dot"}></i>
                  {" Our Story"}
                </div>
                {"\n        "}
                <h2>
                  {"About Deoria "}
                  <span>{"Taekwondo"}</span>
                </h2>
                {"\n        "}
                <div className={"red-line"}></div>
                {"\n        "}
                <p>
                  {
                    "For more than 25 years, Deoria Taekwondo Association has trained athletes in Modern-style Taekwondo, building discipline, fitness, confidence and mental strength."
                  }
                </p>
                {"\n      "}
              </div>
              {"\n      "}
              <p style={{ marginBottom: "16px" }}>
                {
                  "Our association operates with the vision of creating strong, respectful and high-performing martial artists capable of competing at district, state, national and international levels."
                }
              </p>
              {"\n      "}
              <div className={"about-points"}>
                {"\n        "}
                <div className={"about-point"}>
                  <i className={"fas fa-check"}></i>
                  <span>
                    {"Sparring (Kyorugi) — Olympic competition format"}
                  </span>
                </div>
                {"\n        "}
                <div className={"about-point"}>
                  <i className={"fas fa-check"}></i>
                  <span>
                    {"Poomsae Forms — precision, balance & discipline"}
                  </span>
                </div>
                {"\n        "}
                <div className={"about-point"}>
                  <i className={"fas fa-check"}></i>
                  <span>
                    {"Self Defense — real-world practical techniques"}
                  </span>
                </div>
                {"\n        "}
                <div className={"about-point"}>
                  <i className={"fas fa-check"}></i>
                  <span>{"Flexibility & Fitness conditioning"}</span>
                </div>
                {"\n        "}
                <div className={"about-point"}>
                  <i className={"fas fa-check"}></i>
                  <span>{"Competition Training & mental toughness"}</span>
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <a
                href={"#contact"}
                className={"btn"}
                style={{ marginTop: "10px" }}
              >
                <i className={"fas fa-arrow-right"}></i>
                {" Join"}
              </a>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </section>
    </>
  );
}
export function Coach({ onToggleMenu, onProgram, onCloseProgram, program }) {
  return (
    <>
      <section className={"coach reveal"} id={"coach"}>
        {"\n"}
        <div className={"container"}>
          {"\n  "}
          <div className={"coach-layout"}>
            {"\n    "}
            <div className={"coach-image reveal-left"}>
              {"\n      "}
              <img
                src={
                  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1789852003/WhatsApp_Image_2026-09-20_at_2.34.45_AM_dsdegi.jpg"
                }
                alt={"Coach Girish Singh"}
              />
              {"\n      "}
              <div className={"coach-cred coach-cred-1"}>
                {"\n        "}
                <h4>{"🌍 International Athlete"}</h4>
                {"\n        "}
                <p>{"World-level competition experience"}</p>
                {"\n      "}
              </div>
              {"\n      "}
              <div className={"coach-cred coach-cred-2"}>
                {"\n        "}
                <h4>{"🏅 National Referee"}</h4>
                {"\n        "}
                <p>{"Certified by Taekwondo Federation"}</p>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            <div className={"coach-content reveal-right"}>
              {"\n      "}
              <h3>{"HEAD COACH"}</h3>
              {"\n      "}
              <h2>
                {"Girish"}
                <br />
                {"Singh"}
              </h2>
              {"\n      "}
              <div className={"coach-badges"}>
                {"\n        "}
                <div className={"coach-badge"}>
                  {"🌍 International Athlete"}
                </div>
                {"\n        "}
                <div className={"coach-badge"}>{"🏅 National Referee"}</div>
                {"\n        "}
                <div className={"coach-badge"}>{"🥋 Black Belt – 4th DAN"}</div>
                {"\n      "}
              </div>
              {"\n      "}
              <div className={"coach-quote"}>
                {'"A true martial artist builds character before medals."'}
              </div>
              {"\n      "}
              <a href={"#contact"} className={"btn"}>
                <i className={"fas fa-users"}></i>
                {" Train Under Coach"}
              </a>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </section>
    </>
  );
}
export function President({
  onToggleMenu,
  onProgram,
  onCloseProgram,
  program,
}) {
  return (
    <>
      <section className={"president reveal"} id={"president"}>
        {"\n"}
        <div className={"container"}>
          {"\n  "}
          <div className={"coach-layout"}>
            {"\n    "}
            <div className={"president-photo-col reveal-left"}>
              {"\n      "}
              <div className={"coach-image"}>
                {"\n        "}
                {"\n        "}
                <img
                  src={
                    "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1789852182/WhatsApp_Image_2026-09-20_at_2.34.46_AM_mqpmoo.jpg"
                  }
                  alt={"President of Deoria Taekwondo Association"}
                  width={"380"}
                  height={"480"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    if (e.currentTarget.nextElementSibling)
                      e.currentTarget.nextElementSibling.style.display =
                        "block";
                  }}
                />
                {"\n        "}
                <div className={"photo-fallback"}>
                  {"\n          "}
                  <strong>{"PRESIDENT PHOTO"}</strong>
                  {"\n          Save the official portrait as"}
                  <br />
                  <code>{"assets/images/president.jpg"}</code>
                  {"\n        "}
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <div className={"president-info"}>
                {"\n        "}
                <div className={"pi-role"}>{"ASSOCIATION PRESIDENT"}</div>
                {"\n       "}
                <h3>{"Dr. Sanjay Kanodia"}</h3>
                {"\n        "}
                <p className={"pi-org"}>{"Deoria Taekwondo Association"}</p>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            <div className={"coach-content reveal-right"}>
              {"\n      "}
              <h3>{"ASSOCIATION LEADERSHIP"}</h3>
              {"\n      "}
              <h2>{"President"}</h2>
              {"\n      "}
              <div className={"red-line"}></div>
              {"\n      "}
              <p>
                {
                  "Working with the coaching staff to guide the association, welcome new students, and uphold the standards of modern-style Taekwondo."
                }
              </p>
              {"\n      "}
              <div className={"coach-badges"}>
                {"\n        "}
                <div className={"coach-badge"}>
                  {"🥋 Association Leadership"}
                </div>
                {"\n        "}
                <div className={"coach-badge"}>{"🏅 Athlete Development"}</div>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </section>
    </>
  );
}
export function TrainingRange({
  onToggleMenu,
  onProgram,
  onCloseProgram,
  program,
}) {
  return (
    <>
      <div className={"video-range"} id={"training-video-range"}>
        {"\n"}
        <div className={"video-range-background"} aria-hidden={"true"}>
          {"\n  "}
          <video
            className={"video-range-video"}
            muted={true}
            loop={true}
            playsInline={true}
            preload={"none"}
            poster={
              "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782554065/ashish_b_belt_zq9jmr.jpg"
            }
            tabIndex={"-1"}
          >
            {"\n    "}
            <source
              src={
                "https://res.cloudinary.com/dl4pvlmzt/video/upload/v1766046064/download_dxaewa.mp4"
              }
              type={"video/mp4"}
            />
            {"\n  "}
          </video>
          {"\n  "}
          <div className={"video-range-overlay"}></div>
          {"\n"}
        </div>
        {"\n\n"}
        {"\n"}
        <section className={"gallery reveal"} id={"gallery"}>
          {"\n  "}
          <div className={"section-head"}>
            {"\n    "}
            <div className={"section-title"}>
              {"\n      "}
              <div className={"section-label"}>
                <i className={"fas fa-images"}></i>
                {" Visual Journey"}
              </div>
              {"\n      "}
              <h2>
                {"Training "}
                <span>{"Gallery"}</span>
              </h2>
              {"\n      "}
              <div className={"red-line"}></div>
              {"\n      "}
              <p>
                {
                  "A glimpse into the discipline and passion at Deoria Taekwondo Association."
                }
              </p>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n  "}
          <HomeGallery images={homeImages} />
          {"\n  "}
          {"\n"}
        </section>
        {"\n\n"}
        {"\n"}
        <div className={"gallery-cta-wrap"}>
          {"\n  "}
          <div className={"btn-gallery-pulse"}></div>
          {"\n  "}
          <div className={"btn-gallery-pulse"}></div>
          {"\n  "}
          <a href={"gallery.html"} className={"btn-gallery-highlight"}>
            {"\n    "}
            <i className={"fas fa-images btn-icon"}></i>
            {"\n    View Full Gallery\n    "}
            <i
              className={"fas fa-arrow-right"}
              style={{ fontSize: "13px", opacity: "0.8" }}
            ></i>
            {"\n  "}
          </a>
          {"\n  "}
          <span className={"gallery-cta-tag"}>
            {"Training · Events · Competition"}
          </span>
          {"\n"}
        </div>
        {"\n\n"}
        {"\n"}
        <section className={"programs reveal"} id={"programs"}>
          {"\n"}
          <div className={"container"}>
            {"\n  "}
            <div className={"section-title"}>
              {"\n    "}
              <div className={"section-label"}>
                <i className={"fas fa-dumbbell"}></i>
                {" What We Offer"}
              </div>
              {"\n    "}
              <h2>
                {"Training "}
                <span>{"Programs"}</span>
              </h2>
              {"\n    "}
              <div className={"red-line"}></div>
              {"\n  "}
            </div>
            {"\n  "}
            <div className={"program-grid"}>
              {"\n    "}
              <div
                className={"program-card"}
                data-program={"kyorugi"}
                role={"button"}
                tabIndex={"0"}
                aria-label={"Learn about Kyorugi sparring"}
                onClick={(e) => onProgram("kyorugi", e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onProgram("kyorugi", e.currentTarget);
                  }
                }}
              >
                {"\n      "}
                <div className={"prog-icon"}>
                  <i className={"fas fa-fist-raised"}></i>
                </div>
                {"\n      "}
                <h3>{"Kyorugi Sparring"}</h3>
                {"\n      "}
                <p>
                  {
                    "Olympic style sparring with modern competition techniques, footwork, and counter-attack strategies."
                  }
                </p>
                {"\n      "}
                <div className={"prog-arrow"}>
                  {"Learn More "}
                  <i className={"fas fa-arrow-right"}></i>
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <div
                className={"program-card"}
                data-program={"poomsae"}
                role={"button"}
                tabIndex={"0"}
                aria-label={"Learn about Poomsae forms"}
                onClick={(e) => onProgram("poomsae", e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onProgram("poomsae", e.currentTarget);
                  }
                }}
              >
                {"\n      "}
                <div className={"prog-icon"}>
                  <i className={"fas fa-fire"}></i>
                </div>
                {"\n      "}
                <h3>{"Poomsae Forms"}</h3>
                {"\n      "}
                <p>
                  {
                    "Traditional forms for precision, balance and discipline — from Taeguek to Koryo and beyond."
                  }
                </p>
                {"\n      "}
                <div className={"prog-arrow"}>
                  {"Learn More "}
                  <i className={"fas fa-arrow-right"}></i>
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <div
                className={"program-card"}
                data-program={"selfdefense"}
                role={"button"}
                tabIndex={"0"}
                aria-label={"Learn about self-defense training"}
                onClick={(e) => onProgram("selfdefense", e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onProgram("selfdefense", e.currentTarget);
                  }
                }}
              >
                {"\n      "}
                <div className={"prog-icon"}>
                  <i className={"fas fa-shield-halved"}></i>
                </div>
                {"\n      "}
                <h3>{"Self Defense"}</h3>
                {"\n      "}
                <p>
                  {
                    "Practical self-defense techniques for real-world situations — build confidence and situational awareness."
                  }
                </p>
                {"\n      "}
                <div className={"prog-arrow"}>
                  {"Learn More "}
                  <i className={"fas fa-arrow-right"}></i>
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </section>
        {"\n\n"}
        {"\n"}
        <section className={"news reveal"} id={"news"}>
          {"\n"}
          <div className={"container"}>
            {"\n  "}
            <div className={"section-title"}>
              {"\n    "}
              <div className={"section-label"}>
                <i className={"fas fa-users"}></i>
                {" Association life"}
              </div>
              {"\n    "}
              <h2>
                {"Training & "}
                <span>{"Community"}</span>
              </h2>
              {"\n    "}
              <div className={"red-line"}></div>
              {"\n  "}
            </div>
            {"\n  "}
            <div className={"news-grid"} id={"newsGrid"}>
              {"\n    "}
              <article className={"news-card"}>
                {"\n      "}
                <h3>
                  {
                    "Build technique, fitness and confidence through consistent Taekwondo training."
                  }
                </h3>
                {"\n      "}
                <span>
                  <i className={"fas fa-fist-raised"}></i>
                  {" Training"}
                </span>
                {"\n    "}
              </article>
              {"\n    "}
              <article className={"news-card"}>
                {"\n      "}
                <h3>
                  {
                    "Prepare for district, state and national championships with Coach Girish Singh."
                  }
                </h3>
                {"\n      "}
                <span>
                  <i className={"fas fa-trophy"}></i>
                  {" Competition prep"}
                </span>
                {"\n    "}
              </article>
              {"\n    "}
              <article className={"news-card"}>
                {"\n      "}
                <h3>
                  {
                    "New students are welcome to explore Kyorugi, Poomsae, fitness and self-defense."
                  }
                </h3>
                {"\n      "}
                <span>
                  <i className={"fas fa-user-plus"}></i>
                  {" New students"}
                </span>
                {"\n    "}
              </article>
              {"\n  "}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </section>
        {"\n\n"}
        {"\n"}
        <section className={"find-us reveal"} id={"find-us"}>
          {"\n"}
          <div className={"container"}>
            {"\n  "}
            <div className={"section-title"}>
              {"\n    "}
              <div className={"section-label"}>
                <i className={"fas fa-map-location-dot"}></i>
                {" Visit Us"}
              </div>
              {"\n    "}
              <h2>
                {"Find Our "}
                <span>{"Dojang"}</span>
              </h2>
              {"\n    "}
              <div className={"red-line"}></div>
              {"\n    "}
              <p>
                {
                  "Training happens at Ravindra Kishor Shahi Sports Stadium, Deoria. Tap the map to get directions."
                }
              </p>
              {"\n  "}
            </div>
            {"\n  "}
            <div className={"map-wrap"}>
              {"\n    "}
              <iframe
                src={
                  "https://www.google.com/maps?q=Ravindra+Kishor+Shahi+Sports+Stadium,+Deoria,+Uttar+Pradesh&output=embed"
                }
                loading={"lazy"}
                referrerPolicy={"no-referrer-when-downgrade"}
                title={"Ravindra Kishor Shahi Sports Stadium, Deoria — Map"}
              ></iframe>
              {"\n    "}
              <a
                className={"map-overlay-link"}
                href={
                  "https://www.google.com/maps/dir/?api=1&destination=Ravindra+Kishor+Shahi+Sports+Stadium,+Deoria,+Uttar+Pradesh"
                }
                target={"_blank"}
                rel={"noopener"}
              >
                {"\n      "}
                <div className={"moi"}>
                  <i className={"fas fa-location-dot"}></i>
                </div>
                {"\n      "}
                <div>
                  {"\n        "}
                  <h4>{"Ravindra Kishor Shahi Sports Stadium"}</h4>
                  {"\n        "}
                  <span>
                    {"Tap for Directions "}
                    <i className={"fas fa-diamond-turn-right"}></i>
                  </span>
                  {"\n      "}
                </div>
                {"\n    "}
              </a>
              {"\n  "}
            </div>
            {"\n"}
          </div>
          {"\n"}
        </section>
        {"\n"}
      </div>
    </>
  );
}
export function Websites({ onToggleMenu, onProgram, onCloseProgram, program }) {
  return (
    <>
      <section className={"affiliations reveal"} id={"taekwondo-websites"}>
        {"\n"}
        <div className={"container"}>
          {"\n  "}
          <div className={"section-title"}>
            {"\n    "}
            <div className={"section-label"}>
              <i className={"fas fa-globe"} aria-hidden={"true"}></i>
              {" Useful Taekwondo Links"}
            </div>
            {"\n    "}
            <h2>
              {"Explore "}
              <span>{"Taekwondo Websites"}</span>
            </h2>
            {"\n    "}
            <div className={"red-line"}></div>
            {"\n    "}
            <p>
              {
                "Visit the official websites of Taekwondo organizations at the state, national, and international levels."
              }
            </p>
            {"\n  "}
          </div>
          {"\n  "}
          <div className={"affil-grid"}>
            {"\n    "}
            <a
              href={"https://www.uptaekwondo.com/"}
              target={"_blank"}
              rel={"noopener"}
              className={"affil-card"}
            >
              {"\n      "}
              <div className={"affil-icon"}>
                {"\n        "}
                <img
                  src={
                    "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1790488849/UP_tkd_logo_zyht3u.png"
                  }
                  alt={"UP Taekwondo Association logo"}
                  width={"110"}
                  height={"110"}
                />
                {"\n      "}
              </div>
              {"\n      "}
              <h4>{"UP Taekwondo Association"}</h4>
              {"\n      "}
              <p>{"Learn about Taekwondo in Uttar Pradesh."}</p>
              {"\n      "}
              <span className={"affil-visit"}>
                {"Visit Website "}
                <i
                  className={"fas fa-arrow-up-right-from-square"}
                  aria-hidden={"true"}
                ></i>
              </span>
              {"\n    "}
            </a>
            {"\n    "}
            <a
              href={"https://www.indiataekwondo.com/"}
              target={"_blank"}
              rel={"noopener"}
              className={"affil-card"}
            >
              {"\n      "}
              <div className={"affil-icon"}>
                {"\n        "}
                <img
                  src={
                    "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1790489123/india_tkd_logo_hm0cuo.png"
                  }
                  alt={"India Taekwondo logo"}
                  width={"110"}
                  height={"110"}
                />
                {"\n      "}
              </div>
              {"\n      "}
              <h4>{"India Taekwondo"}</h4>
              {"\n      "}
              <p>{"Explore Taekwondo news and activities across India."}</p>
              {"\n      "}
              <span className={"affil-visit"}>
                {"Visit Website "}
                <i
                  className={"fas fa-arrow-up-right-from-square"}
                  aria-hidden={"true"}
                ></i>
              </span>
              {"\n    "}
            </a>
            {"\n    "}
            <a
              href={"https://www.worldtaekwondo.org/"}
              target={"_blank"}
              rel={"noopener"}
              className={"affil-card"}
            >
              {"\n      "}
              <div className={"affil-icon"}>
                {"\n        "}
                <img
                  src={
                    "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1790488370/world_tkd_logo_rjbwt2.png"
                  }
                  alt={"World Taekwondo logo"}
                  width={"110"}
                  height={"110"}
                />
                {"\n      "}
              </div>
              {"\n      "}
              <h4>{"World Taekwondo"}</h4>
              {"\n      "}
              <p>
                {"Discover the international federation for Olympic Taekwondo."}
              </p>
              {"\n      "}
              <span className={"affil-visit"}>
                {"Visit Website "}
                <i
                  className={"fas fa-arrow-up-right-from-square"}
                  aria-hidden={"true"}
                ></i>
              </span>
              {"\n    "}
            </a>
            {"\n  "}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </section>
    </>
  );
}
export function Contact({ onToggleMenu, onProgram, onCloseProgram, program }) {
  return (
    <>
      <section className={"contact reveal"} id={"contact"}>
        {"\n"}
        <div className={"container"}>
          {"\n  "}
          <div className={"section-title"}>
            {"\n    "}
            <div className={"section-label"}>
              <i className={"fas fa-envelope"}></i>
              {" Get in Touch"}
            </div>
            {"\n    "}
            <h2>
              {"Contact "}
              <span>{"Us"}</span>
            </h2>
            {"\n    "}
            <div className={"red-line"}></div>
            {"\n  "}
          </div>
          {"\n  "}
          <div className={"contact-grid"}>
            {"\n    "}
            <div className={"contact-form"}>
              {"\n      "}
              <h3
                style={{
                  fontFamily: "'Bebas Neue',sans-serif",
                  fontSize: "28px",
                  letterSpacing: "2px",
                  marginBottom: "10px",
                }}
              >
                {"CONNECT WITH US"}
              </h3>
              {"\n      "}
              <p style={{ color: "var(--muted)", marginBottom: "28px" }}>
                {
                  "Choose a channel for enrollment questions and association updates."
                }
              </p>
              {"\n      "}
              <a
                href={"https://wa.me/918318066739"}
                className={"social-card"}
                target={"_blank"}
                rel={"noopener"}
              >
                {"\n        "}
                <div className={"social-icon whatsapp"}>
                  <i className={"fab fa-whatsapp"} aria-hidden={"true"}></i>
                </div>
                {"\n        "}
                <div className={"social-info"}>
                  <span>{"WHATSAPP"}</span>
                  <h4>{"Message us"}</h4>
                </div>
                {"\n      "}
              </a>
              {"\n      "}
              <a
                href={
                  "https://www.instagram.com/girishsingh129?igsh=ZTFkZmFocnViMnEz"
                }
                className={"social-card"}
                target={"_blank"}
                rel={"noopener"}
              >
                {"\n        "}
                <div className={"social-icon instagram"}>
                  <i className={"fab fa-instagram"} aria-hidden={"true"}></i>
                </div>
                {"\n        "}
                <div className={"social-info"}>
                  <span>{"INSTAGRAM"}</span>
                  <h4>{"@girishsingh129"}</h4>
                </div>
                {"\n      "}
              </a>
              {"\n      "}
              <a
                href={"https://www.facebook.com/share/1Craowrqsz/"}
                className={"social-card"}
                target={"_blank"}
                rel={"noopener"}
              >
                {"\n        "}
                <div className={"social-icon facebook"}>
                  <i className={"fab fa-facebook-f"} aria-hidden={"true"}></i>
                </div>
                {"\n        "}
                <div className={"social-info"}>
                  <span>{"FACEBOOK"}</span>
                  <h4>{"Deoria Taekwondo Association"}</h4>
                </div>
                {"\n      "}
              </a>
              {"\n    "}
            </div>
            {"\n    "}
            <div className={"contact-right"}>
              {"\n      "}
              <div className={"contact-info-head"}>
                {"\n        "}
                <h3>{"Contact details"}</h3>
                {"\n        "}
                <div className={"red-line"}></div>
                {"\n        "}
                <p style={{ color: "var(--muted)", fontSize: "15px" }}>
                  {
                    "Ask about enrollment, age groups, current class times, and fees."
                  }
                </p>
                {"\n      "}
              </div>
              {"\n      "}
              <div className={"contact-box"}>
                {"\n        "}
                <div className={"cbox-icon"}>
                  <i className={"fas fa-phone"} aria-hidden={"true"}></i>
                </div>
                {"\n        "}
                <div className={"cbox-text"}>
                  <h4>{"Phone"}</h4>
                  <p>
                    <a
                      href={"tel:+918318066739"}
                      style={{ color: "inherit", textDecoration: "none" }}
                    >
                      {"+91 83180 66739"}
                    </a>
                  </p>
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <div className={"contact-box"}>
                {"\n        "}
                <div className={"cbox-icon"}>
                  <i className={"fas fa-envelope"} aria-hidden={"true"}></i>
                </div>
                {"\n        "}
                <div className={"cbox-text"}>
                  <h4>{"Email"}</h4>
                  <p>
                    <a
                      href={"mailto:deoriataekwondo@gmail.com"}
                      style={{ color: "inherit", textDecoration: "none" }}
                    >
                      {"deoriataekwondo@gmail.com"}
                    </a>
                  </p>
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <div className={"contact-box"}>
                {"\n        "}
                <div className={"cbox-icon"}>
                  <i className={"fas fa-clock"} aria-hidden={"true"}></i>
                </div>
                {"\n        "}
                <div className={"cbox-text"}>
                  <h4>{"Class schedule"}</h4>
                  <p>{"Contact us for current class times."}</p>
                </div>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </section>
    </>
  );
}
export function Footer({ onToggleMenu, onProgram, onCloseProgram, program }) {
  return (
    <>
      <footer>
        {"\n  "}
        <div className={"footer-grid"}>
          {"\n    "}
          <div className={"footer-brand"}>
            {"\n      "}
            <h2>
              <img
                src={
                  "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782634605/a56c0ac4-a6a0-4b51-a197-9ccc21ee9bd9_ptiuvb.png"
                }
                width={"40"}
                height={"40"}
                alt={""}
                aria-hidden={"true"}
              />
              {" Deoria Taekwondo"}
            </h2>
            {"\n      "}
            <div className={"red-line"} style={{ marginTop: "0" }}></div>
            {"\n      "}
            <p>
              {
                "Developing confident martial artists through disciplined training, fitness, and respect in Deoria."
              }
            </p>
            {"\n      "}
            <div className={"footer-socials"}>
              {"\n        "}
              <a
                className={"footer-social"}
                href={"https://wa.me/918318066739"}
                target={"_blank"}
                rel={"noopener"}
                aria-label={"WhatsApp"}
              >
                <i className={"fab fa-whatsapp"}></i>
              </a>
              {"\n        "}
              <a
                className={"footer-social"}
                href={
                  "https://www.instagram.com/girishsingh129?igsh=ZTFkZmFocnViMnEz"
                }
                target={"_blank"}
                rel={"noopener"}
                aria-label={"Instagram"}
              >
                <i className={"fab fa-instagram"}></i>
              </a>
              {"\n        "}
              <a
                className={"footer-social"}
                href={"https://www.facebook.com/share/1Craowrqsz/"}
                target={"_blank"}
                rel={"noopener"}
                aria-label={"Facebook"}
              >
                <i className={"fab fa-facebook-f"}></i>
              </a>
              {"\n        "}
              <a
                className={"footer-social"}
                href={"tel:+918318066739"}
                aria-label={"Call"}
              >
                <i className={"fas fa-phone"}></i>
              </a>
              {"\n      "}
            </div>
            {"\n    "}
          </div>
          {"\n    "}
          <div className={"footer-col"}>
            {"\n      "}
            <h4>{"Quick Links"}</h4>
            {"\n      "}
            <a href={"#home"}>{"Home"}</a>
            {"\n      "}
            <a href={"#about"}>{"About"}</a>
            {"\n      "}
            <a href={"#programs"}>{"Programs"}</a>
            {"\n      "}
            <a href={"#coach"}>{"Our Coach"}</a>
            {"\n      "}
            <a href={"gallery.html"}>{"Gallery"}</a>
            {"\n      "}
            <a href={"videos.html"}>{"Videos"}</a>
            {"\n      "}
            <a href={"#contact"}>{"Contact"}</a>
            {"\n    "}
          </div>
          {"\n    "}
          <div className={"footer-col"}>
            {"\n      "}
            <h4>{"Programs"}</h4>
            {"\n      "}
            <a href={"#programs"}>{"Kyorugi Sparring"}</a>
            {"\n      "}
            <a href={"#programs"}>{"Poomsae Forms"}</a>
            {"\n      "}
            <a href={"#programs"}>{"Self Defense"}</a>
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n  "}
        <div className={"footer-bottom"}>
          {"\n    "}
          <p>{"© 2026 Deoria Taekwondo Association. All rights reserved."}</p>
          {"\n    "}
          <p style={{ color: "var(--red)" }}>{"Train · Compete · Excel"}</p>
          {"\n  "}
        </div>
        {"\n"}
      </footer>
    </>
  );
}
export const aboutSlides = [
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/ritik%20vsgs.jpeg",
    alt: "Championship Victory",
    label: "Championship Victory",
    sub: "Deoria District",
  },
  {
    src: "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782554065/ashish_b_belt_zq9jmr.jpg",
    alt: "Training Session",
    label: "Elite Training",
    sub: "Sparring Session",
  },
  {
    src: "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782554963/ceremony_xzyp9d.jpg",
    alt: "Poomsae Forms",
    label: "Poomsae Forms",
    sub: "Precision & Discipline",
  },
  {
    src: "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782555144/stadium_i1gtfu.jpg",
    alt: "Medal Ceremony",
    label: "Medal Ceremony",
    sub: "State Championships",
  },
  {
    src: "https://res.cloudinary.com/dl4pvlmzt/image/upload/v1782460705/dm_i5luso.jpg",
    alt: "Team Spirit",
    label: "Team Spirit",
    sub: "Deoria Taekwondo",
  },
];

export const homeImages = [
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/Priyankatkd.jpeg",
    label: "Sparring Session",
    sub: "Kyorugi Training",
  },
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/WhatsApp%20Image%202025-11-22%20at%2014.58.19_c498ec69.jpg",
    label: "Forms Practice",
    sub: "Poomsae Discipline",
  },
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/harsh%20tkd.PNG",
    label: "Championship Ready",
    sub: "Competition Prep",
  },
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/abhiskek%20tkd.jpeg",
    label: "Taekwondo Training",
    sub: "Daily Workout",
  },
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/mithun%20tkd.jpeg",
    label: "Team Practice",
    sub: "Group Training",
  },
  {
    src: "https://raw.githubusercontent.com/RohanTkd-ux/web-Photos/refs/heads/main/madhav.jpg",
    label: "Our Champions",
    sub: "Deoria Taekwondo",
  },
];
