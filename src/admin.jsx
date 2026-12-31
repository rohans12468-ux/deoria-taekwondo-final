import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./lib/supabase.js";
import { images as galleryImages } from "./generated/gallery.jsx";
import { images as poomsaeImages } from "./generated/poomsae.jsx";
import { images as otherImages } from "./generated/other.jsx";
import { aboutSlides as defaultAboutSlides, homeImages as defaultHomeImages } from "./generated/index.jsx";
import { AdminStudents } from "./admin-students.jsx";
import { parseVideoLink } from "./lib/video-links.js";
import "./admin.css";

const categoryLabels = { gallery: "Photos", poomsae: "Poomsae", other: "Other photos" };

function Admin() {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState([]);
  const [siteVideos, setSiteVideos] = useState([]);
  const [openVideoId, setOpenVideoId] = useState(null);
  const [openPhotoGroup, setOpenPhotoGroup] = useState(null);
  const [hero, setHero] = useState(null);
  const [aboutPhotoSlides, setAboutPhotoSlides] = useState(defaultAboutSlides);
  const [openAboutSlide, setOpenAboutSlide] = useState(null);
  const [homeGallerySlides, setHomeGallerySlides] = useState(defaultHomeImages);
  const [openGallerySlide, setOpenGallerySlide] = useState(null);
  const [category, setCategory] = useState("gallery");
  const [aboutSlot, setAboutSlot] = useState("0");
  const [gallerySlot, setGallerySlot] = useState("0");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoCategory, setVideoCategory] = useState("training");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadAdminData() {
      setIsAdmin(false);
      if (!session?.user?.id || !supabase) return;
      const { data: adminRow } = await supabase.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle();
      if (!alive) return;
      if (!adminRow) {
        setError("This account is not an admin yet. Follow the admin setup steps in supabase/SETUP.md.");
        return;
      }
      setIsAdmin(true);
      await loadPhotos();
      await loadVideos();
      const [heroResult, aboutResult, galleryResult] = await Promise.all([
        supabase.from("site_settings").select("value").eq("key", "home_hero_image").maybeSingle(),
        supabase.from("site_settings").select("value").eq("key", "about_slides").maybeSingle(),
        supabase.from("site_settings").select("value").eq("key", "home_gallery_slides").maybeSingle(),
      ]);
      if (alive) {
        setHero(heroResult.data?.value || null);
        if (Array.isArray(aboutResult.data?.value) && aboutResult.data.value.length) setAboutPhotoSlides(aboutResult.data.value);
        if (Array.isArray(galleryResult.data?.value) && galleryResult.data.value.length) setHomeGallerySlides(galleryResult.data.value);
      }
    }
    loadAdminData();
    return () => { alive = false; };
  }, [session]);

  async function loadPhotos() {
    const { data, error: queryError } = await supabase.from("site_photos").select("*").order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setPhotos(data || []);
  }

  async function loadVideos() {
    const { data, error: queryError } = await supabase.from("site_videos").select("*").order("position", { ascending: true }).order("created_at", { ascending: false });
    if (queryError) setError(`Video library could not load. Run supabase/video-library.sql in Supabase SQL Editor. (${queryError.message})`);
    else setSiteVideos(data || []);
  }

  async function addVideo(event) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const parsed = parseVideoLink(videoUrl);
      const { error: saveError } = await supabase.from("site_videos").insert({
        platform: parsed.platform,
        source_url: parsed.sourceUrl,
        title: videoTitle.trim(),
        description: videoDescription.trim(),
        category: videoCategory,
        position: Math.max(0, ...siteVideos.map((video) => Number(video.position) || 0)) + 1,
        is_published: true,
      });
      if (saveError) throw saveError;
      setVideoUrl(""); setVideoTitle(""); setVideoDescription(""); setVideoCategory("training");
      setNotice("Video added to the website.");
      await loadVideos();
    } catch (addError) {
      setError(addError.message || "Could not add this video.");
    } finally {
      setBusy(false);
    }
  }

  async function saveVideo(video) {
    setError(""); setNotice("");
    try {
      const parsed = parseVideoLink(video.source_url);
      const { error: saveError } = await supabase.from("site_videos").update({
        platform: parsed.platform,
        source_url: parsed.sourceUrl,
        title: video.title.trim(),
        description: video.description.trim(),
        category: video.category,
        updated_at: new Date().toISOString(),
      }).eq("id", video.id);
      if (saveError) throw saveError;
      setNotice("Video details saved.");
      await loadVideos();
    } catch (saveError) {
      setError(saveError.message || "Could not save video details.");
    }
  }

  async function toggleVideo(video) {
    const { error: saveError } = await supabase.from("site_videos").update({ is_published: !video.is_published, updated_at: new Date().toISOString() }).eq("id", video.id);
    if (saveError) setError(saveError.message);
    else { setNotice(video.is_published ? "Video hidden from the website." : "Video is visible on the website."); await loadVideos(); }
  }

  async function removeVideo(video) {
    if (!window.confirm(`Remove “${video.title || "this video"}” from the website?`)) return;
    setBusy(true); setError("");
    const { error: deleteError } = await supabase.from("site_videos").delete().eq("id", video.id);
    if (deleteError) setError(deleteError.message);
    else { setNotice("Video removed from the website."); await loadVideos(); }
    setBusy(false);
  }

  async function login(event) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError("");
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) setError(authError.message);
    } catch (authError) {
      setError(authError.message || "Could not sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await supabase?.auth.signOut();
    setPhotos([]); setHero(null); setError("");
  }

  async function upload(event) {
    event.preventDefault();
    if (!file || !session?.access_token) return;
    const uploadForm = event.currentTarget;
    setBusy(true); setError(""); setNotice("");
    try {
      if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) {
        throw new Error("Choose an image file smaller than 12 MB.");
      }
      const signatureResponse = await fetch("/.netlify/functions/cloudinary-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: "upload" }),
      });
      const signed = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signed.error || "Could not authorize the image upload.");
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signed.apiKey);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("signature", signed.signature);
      const cloudResponse = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, { method: "POST", body: form });
      const asset = await cloudResponse.json();
      if (!cloudResponse.ok) throw new Error(asset.error?.message || "Cloudinary upload failed.");
      const photoTitle = title.trim() || file.name.replace(/\.[^.]+$/, "");
      if (category === "home") {
        const value = { url: asset.secure_url, public_id: asset.public_id };
        const { error: saveError } = await supabase.from("site_settings").upsert({ key: "home_hero_image", value }, { onConflict: "key" });
        if (saveError) throw saveError;
        setHero(value);
        setNotice("Homepage main photo updated.");
      } else if (category === "about") {
        const isNewSlide = aboutSlot === "new";
        if (isNewSlide && aboutPhotoSlides.length >= 10) throw new Error("The slideshow can contain up to 10 photos.");
        const slot = Number(aboutSlot);
        const current = isNewSlide ? {} : (aboutPhotoSlides[slot] || {});
        const label = title.trim() || current.label || `About photo ${aboutPhotoSlides.length + 1}`;
        const nextSlide = {
          ...current, src: asset.secure_url, public_id: asset.public_id,
          alt: label, label, sub: caption.trim() || current.sub || "Deoria Taekwondo",
        };
        const nextSlides = isNewSlide ? [...aboutPhotoSlides, nextSlide] : aboutPhotoSlides.map((slide, index) => index === slot ? nextSlide : slide);
        const { error: saveError } = await supabase.from("site_settings").upsert({ key: "about_slides", value: nextSlides }, { onConflict: "key" });
        if (saveError) throw saveError;
        setAboutPhotoSlides(nextSlides);
        if (isNewSlide) {
          setAboutSlot(String(nextSlides.length - 1));
          setOpenAboutSlide(nextSlides.length - 1);
        }
        setNotice(isNewSlide ? "Photo added to the About slideshow." : `About slideshow photo ${slot + 1} updated.`);
      } else if (category === "home-gallery") {
        const isNewSlide = gallerySlot === "new";
        if (isNewSlide && homeGallerySlides.length >= 10) throw new Error("The homepage carousel can contain up to 10 photos.");
        const slot = Number(gallerySlot);
        const current = isNewSlide ? {} : (homeGallerySlides[slot] || {});
        const label = title.trim() || current.label || `Association highlight ${homeGallerySlides.length + 1}`;
        const nextSlide = { ...current, src: asset.secure_url, public_id: asset.public_id, label, sub: caption.trim() || current.sub || "Deoria Taekwondo" };
        const nextSlides = isNewSlide ? [...homeGallerySlides, nextSlide] : homeGallerySlides.map((slide, index) => index === slot ? nextSlide : slide);
        const { error: saveError } = await supabase.from("site_settings").upsert({ key: "home_gallery_slides", value: nextSlides }, { onConflict: "key" });
        if (saveError) throw saveError;
        setHomeGallerySlides(nextSlides);
        if (isNewSlide) { setGallerySlot(String(nextSlides.length - 1)); setOpenGallerySlide(nextSlides.length - 1); }
        setNotice(isNewSlide ? "Photo added to the homepage highlights." : `Homepage highlight ${slot + 1} updated.`);
      } else {
        const { error: saveError } = await supabase.from("site_photos").insert({
          category, image_url: asset.secure_url, cloudinary_public_id: asset.public_id,
          title: photoTitle, caption: caption.trim(), position: 0, is_published: true,
        });
        if (saveError) throw saveError;
        await loadPhotos();
        setNotice("Photo uploaded and added to the website.");
      }
      setFile(null); setTitle(""); setCaption("");
      uploadForm.reset();
    } catch (uploadError) {
      setError(uploadError.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function saveAboutSlide(index, changes) {
    const nextSlides = aboutPhotoSlides.map((slide, slideIndex) => slideIndex === index ? { ...slide, ...changes } : slide);
    const { error: saveError } = await supabase.from("site_settings").upsert({ key: "about_slides", value: nextSlides }, { onConflict: "key" });
    if (saveError) setError(saveError.message);
    else { setAboutPhotoSlides(nextSlides); setNotice(`Slide ${index + 1} text saved.`); }
  }

  async function removeAboutSlide(index) {
    if (aboutPhotoSlides.length <= 1) { setError("Keep at least one slide in the slideshow."); return; }
    if (!window.confirm(`Remove slide ${index + 1} from the homepage slideshow?`)) return;
    const nextSlides = aboutPhotoSlides.filter((_, slideIndex) => slideIndex !== index);
    const { error: saveError } = await supabase.from("site_settings").upsert({ key: "about_slides", value: nextSlides }, { onConflict: "key" });
    if (saveError) setError(saveError.message);
    else { setAboutPhotoSlides(nextSlides); setAboutSlot("0"); setOpenAboutSlide(null); setNotice("Slide removed from the homepage slideshow."); }
  }

  async function saveHomeGallerySlide(index, changes) {
    const nextSlides = homeGallerySlides.map((slide, slideIndex) => slideIndex === index ? { ...slide, ...changes } : slide);
    const { error: saveError } = await supabase.from("site_settings").upsert({ key: "home_gallery_slides", value: nextSlides }, { onConflict: "key" });
    if (saveError) setError(saveError.message);
    else { setHomeGallerySlides(nextSlides); setNotice(`Homepage highlight ${index + 1} text saved.`); }
  }

  async function removeHomeGallerySlide(index) {
    if (homeGallerySlides.length <= 1) { setError("Keep at least one photo in the homepage carousel."); return; }
    if (!window.confirm(`Remove homepage highlight ${index + 1}?`)) return;
    const nextSlides = homeGallerySlides.filter((_, slideIndex) => slideIndex !== index);
    const { error: saveError } = await supabase.from("site_settings").upsert({ key: "home_gallery_slides", value: nextSlides }, { onConflict: "key" });
    if (saveError) setError(saveError.message);
    else { setHomeGallerySlides(nextSlides); setGallerySlot("0"); setOpenGallerySlide(null); setNotice("Homepage highlight removed."); }
  }

  async function importCurrentPhotos() {
    setBusy(true); setError(""); setNotice("");
    const legacy = [
      ...galleryImages.map((image_url, index) => ({ category: "gallery", image_url, title: `Photo ${index + 1}`, is_published: true })),
      ...poomsaeImages.map((image_url, index) => ({ category: "poomsae", image_url, title: `Poomsae photo ${index + 1}`, is_published: true })),
      ...otherImages.map((image_url, index) => ({ category: "other", image_url, title: `Other photo ${index + 1}`, is_published: true })),
    ];
    const { error: importError } = await supabase.from("site_photos").upsert(legacy, { onConflict: "category,image_url", ignoreDuplicates: true });
    if (importError) setError(importError.message);
    else { setNotice(`${legacy.length} existing photos imported. You can now manage them here.`); await loadPhotos(); }
    setBusy(false);
  }

  async function savePhoto(photo) {
    const { error: saveError } = await supabase.from("site_photos").update({ title: photo.title, caption: photo.caption }).eq("id", photo.id);
    if (saveError) setError(saveError.message);
    else setNotice("Photo details saved.");
  }

  async function togglePublished(photo) {
    const { error: saveError } = await supabase.from("site_photos").update({ is_published: !photo.is_published }).eq("id", photo.id);
    if (saveError) setError(saveError.message); else await loadPhotos();
  }

  async function removePhoto(photo) {
    if (!window.confirm(`Remove “${photo.title || "this photo"}” from the website?`)) return;
    setBusy(true); setError("");
    try {
      if (photo.cloudinary_public_id) {
        const response = await fetch("/.netlify/functions/cloudinary-signature", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({ action: "delete", publicId: photo.cloudinary_public_id }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not delete the image file.");
      }
      const { error: deleteError } = await supabase.from("site_photos").delete().eq("id", photo.id);
      if (deleteError) throw deleteError;
      await loadPhotos(); setNotice("Photo removed.");
    } catch (deleteError) { setError(deleteError.message); }
    finally { setBusy(false); }
  }

  const grouped = useMemo(() => Object.fromEntries(Object.keys(categoryLabels).map((key) => [key, photos.filter((photo) => photo.category === key)])), [photos]);

  if (!supabase) return <main className="admin-shell"><p className="admin-alert error">Supabase settings are missing. Check the local .env.local file and restart Vite.</p></main>;
  if (!session) return (
    <main className="admin-shell admin-auth">
      <a href="index.html" className="admin-back"><i className="fas fa-arrow-left" /> Website</a>
      <section className="admin-auth-card">
        <div className="admin-mark">🥋</div>
        <span className="admin-eyebrow">DEORIA TAEKWONDO ASSOCIATION</span>
        <h1>Admin portal</h1>
        <p>Sign in to manage photos and the homepage image.</p>
        <form onSubmit={login}>
          <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="admin-alert error">{error}</p>}
          <button className="admin-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <small>Admin accounts are created by the association. Student accounts will be handled separately.</small>
      </section>
    </main>
  );

  if (!isAdmin) return (
    <main className="admin-shell admin-auth"><section className="admin-auth-card">
      <div className="admin-mark">🔒</div><h1>Admin access needed</h1>
      <p>{error || "This account has not been granted admin access."}</p>
      <button className="admin-secondary" onClick={logout}>Sign out</button>
    </section></main>
  );

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <a className="admin-brand" href="index.html"><span>🥋</span><span>Deoria TKD <small>ADMIN</small></span></a>
        <div className="admin-user"><a className="admin-secondary link-button" href="student.html">Student portal <i className="fas fa-arrow-up-right-from-square" /></a><span>{session.user.email}</span><button className="admin-secondary" onClick={logout}>Sign out</button></div>
      </header>
      <div className="admin-content">
        <div className="admin-heading"><div><span className="admin-eyebrow">CONTENT MANAGEMENT</span><h1>Website content</h1><p>Manage photos and videos shown on the website.</p></div><a className="admin-secondary link-button" href="index.html">View website <i className="fas fa-arrow-up-right-from-square" /></a></div>
        {error && <div className="admin-alert error" role="alert">{error}</div>}
        {notice && <div className="admin-alert success" role="status">{notice}</div>}
        <section className="admin-panel hero-panel">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">HOMEPAGE</span><h2>Main cover photo</h2><p>This is the large background photo at the top of the homepage.</p></div></div>
          <div className="hero-preview" style={hero?.url ? { backgroundImage: `linear-gradient(90deg,rgba(7,9,26,.68),rgba(7,9,26,.12)),url("${hero.url}")` } : undefined}>
            {!hero?.url && <span>Current built-in homepage image</span>}
            <span className="preview-tag">LIVE HERO</span>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">ABOUT DEORIA · {aboutPhotoSlides.length}/10</span><h2>Homepage slideshow</h2><p>Add up to 10 photos. Use fewer if you like; the slideshow loops through the slides you have. Edit each slide’s title and subtitle here.</p></div></div>
          <div className="about-admin-slides">{aboutPhotoSlides.map((slide, index) => <AboutSlideCard key={`${index}-${slide.src}`} slide={slide} index={index} isOpen={openAboutSlide === index} onToggle={() => setOpenAboutSlide((current) => current === index ? null : index)} disabled={busy} onSave={saveAboutSlide} onDelete={removeAboutSlide} />)}</div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">HOMEPAGE · {homeGallerySlides.length}/10</span><h2>Association highlights carousel</h2><p>Manage the photos in the homepage carousel. Add up to 10; it loops through the slides you have. Edit each photo’s title and subtitle.</p></div></div>
          <div className="about-admin-slides">{homeGallerySlides.map((slide, index) => <AboutSlideCard key={`${index}-${slide.src}`} slide={slide} index={index} isOpen={openGallerySlide === index} onToggle={() => setOpenGallerySlide((current) => current === index ? null : index)} disabled={busy} onSave={saveHomeGallerySlide} onDelete={removeHomeGallerySlide} />)}</div>
        </section>
        <section className="admin-panel upload-panel">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">ADD CONTENT</span><h2>Upload a photo</h2><p>Choose where it should appear and add a title or caption.</p></div></div>
          <form className="upload-form" onSubmit={upload}>
            <label>Show this photo in<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="gallery">Photos gallery</option><option value="poomsae">Poomsae event</option><option value="other">Other photos</option><option value="home">Homepage main cover</option><option value="about">About slideshow</option><option value="home-gallery">Homepage highlights carousel</option></select></label>
            {category === "about" && <label>{aboutSlot === "new" ? "Add new slide" : "Replace slide photo"}<select value={aboutSlot} onChange={(event) => setAboutSlot(event.target.value)}>{aboutPhotoSlides.map((slide, index) => <option key={index} value={index}>Slide {index + 1} — {slide.label || "About Deoria"}</option>)}{aboutPhotoSlides.length < 10 && <option value="new">＋ Add a new slide</option>}</select></label>}
            {category === "home-gallery" && <label>{gallerySlot === "new" ? "Add new photo" : "Replace photo"}<select value={gallerySlot} onChange={(event) => setGallerySlot(event.target.value)}>{homeGallerySlides.map((slide, index) => <option key={index} value={index}>Photo {index + 1} — {slide.label || "Association highlight"}</option>)}{homeGallerySlides.length < 10 && <option value="new">＋ Add a new photo</option>}</select></label>}
            <label>Photo title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="For example: District championship 2026" /></label>
            {category !== "home" && <label>{category === "about" ? "Slideshow subtitle" : "Caption (optional)"}<input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder={category === "about" ? "For example: State Championships" : "A short description"} /></label>}
            <label className="file-field">Image file<input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} required /><span>JPG, PNG or WebP · up to 12 MB</span></label>
            <div className="upload-actions"><span>{file ? file.name : "Select an image to continue"}</span><button className="admin-primary" disabled={busy || !file}>{busy ? "Working…" : category === "home" ? "Update homepage photo" : "Upload photo"}</button></div>
          </form>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-head import-head"><div><span className="admin-eyebrow">ONE-TIME SETUP</span><h2>Bring existing photos into admin</h2><p>Copies the photos already hard-coded in the three gallery pages into the database so you can manage them here.</p></div><button className="admin-secondary" onClick={importCurrentPhotos} disabled={busy}>Import existing photos</button></div>
        </section>
        <section className="admin-panel photo-manager">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">LIBRARY</span><h2>Managed photos <span className="count-pill">{photos.length}</span></h2></div><button className="admin-secondary" onClick={loadPhotos}>Refresh</button></div>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <div className="photo-group" key={key}>
              <button className="photo-group-toggle" type="button" aria-expanded={openPhotoGroup === key} aria-controls={`photo-group-${key}`} onClick={() => setOpenPhotoGroup((current) => current === key ? null : key)}>
                <span>{label} <small>{grouped[key].length}</small></span>
                <i className={`fas fa-chevron-${openPhotoGroup === key ? "up" : "down"}`} aria-hidden="true" />
              </button>
              {openPhotoGroup === key && <div id={`photo-group-${key}`} className="photo-group-content">
                {grouped[key].length ? <div className="admin-photo-grid">{grouped[key].map((photo) => <PhotoCard key={photo.id} photo={photo} onSave={savePhoto} onToggle={togglePublished} onDelete={removePhoto} disabled={busy} />)}</div> : <p className="empty-library">No managed photos in this section yet.</p>}
              </div>}
            </div>
          ))}
        </section>
        <section className="admin-panel video-manager">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">VIDEO LIBRARY</span><h2>Manage videos <span className="count-pill">{siteVideos.length}</span></h2><p>Paste a YouTube or public Instagram Reel/video link. It will appear on the Videos page.</p></div></div>
          <form className="video-admin-form" onSubmit={addVideo}>
            <label>Video title<input required maxLength={140} value={videoTitle} onChange={(event) => setVideoTitle(event.target.value)} placeholder="For example: District championship final" /></label>
            <label>Category<select value={videoCategory} onChange={(event) => setVideoCategory(event.target.value)}><option value="training">Training</option><option value="competition">Competition</option></select></label>
            <label className="video-url-field">YouTube or Instagram link<input type="url" required value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="Paste the full video or Reel URL" /><small>Only public Instagram posts and Reels can be embedded.</small></label>
            <label className="video-description-field">Description (optional)<input maxLength={500} value={videoDescription} onChange={(event) => setVideoDescription(event.target.value)} placeholder="Short description" /></label>
            <div className="video-form-actions"><button className="admin-primary" disabled={busy || !videoTitle.trim() || !videoUrl.trim()}>{busy ? "Working…" : "Add video"}</button></div>
          </form>
          <div className="admin-video-list">
            {siteVideos.length ? siteVideos.map((video) => <AdminVideoCard key={video.id} video={video} isOpen={openVideoId === video.id} onToggleOpen={() => setOpenVideoId((current) => current === video.id ? null : video.id)} onSave={saveVideo} onToggle={toggleVideo} onDelete={removeVideo} disabled={busy} />) : <p className="empty-library">No videos in the library yet.</p>}
          </div>
        </section>
        <AdminStudents />
        <p className="admin-footer-note">Photo files are stored in Cloudinary. Video links are embedded directly from YouTube or public Instagram posts. Content details and visibility are stored in Supabase.</p>
      </div>
    </main>
  );
}

function AboutSlideCard({ slide, index, isOpen, onToggle, onSave, onDelete, disabled }) {
  const [draft, setDraft] = useState({ label: slide.label || "", sub: slide.sub || "" });
  useEffect(() => setDraft({ label: slide.label || "", sub: slide.sub || "" }), [slide.label, slide.sub]);
  return <article className={`about-admin-slide${isOpen ? " is-open" : ""}`}>
    <button className="about-slide-summary" type="button" aria-expanded={isOpen} onClick={onToggle}>
      <img src={slide.src} alt="" />
      <span><strong>Slide {String(index + 1).padStart(2, "0")}</strong><small>{slide.label || "About Deoria"}</small></span>
      <i className={`fas fa-chevron-${isOpen ? "up" : "down"}`} aria-hidden="true" />
    </button>
    {isOpen && <div className="about-slide-edit-fields">
      <img className="about-slide-large-preview" src={slide.src} alt={slide.alt || slide.label || `About slide ${index + 1}`} />
      <strong>Slide {String(index + 1).padStart(2, "0")}</strong>
      <label>Title<input maxLength={80} value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} /></label>
      <label>Subtitle<input maxLength={120} value={draft.sub} onChange={(event) => setDraft({ ...draft, sub: event.target.value })} /></label>
      <div className="about-slide-edit-actions"><button className="admin-mini" type="button" disabled={disabled} onClick={() => onSave(index, { label: draft.label.trim(), alt: draft.label.trim() || `About slide ${index + 1}`, sub: draft.sub.trim() })}>Save text</button><button className="admin-mini danger" type="button" disabled={disabled} onClick={() => onDelete(index)}>Remove</button></div>
    </div>}
  </article>;
}

function AdminVideoCard({ video, isOpen, onToggleOpen, onSave, onToggle, onDelete, disabled }) {
  const [draft, setDraft] = useState({ title: video.title, source_url: video.source_url, description: video.description || "", category: video.category });
  useEffect(() => setDraft({ title: video.title, source_url: video.source_url, description: video.description || "", category: video.category }), [video.title, video.source_url, video.description, video.category]);
  return <article className={`admin-video-card${video.is_published ? "" : " is-hidden"}${isOpen ? " is-open" : ""}`}>
    <button className="admin-video-summary" type="button" aria-expanded={isOpen} onClick={onToggleOpen}>
      <span className={`video-platform-tag ${video.platform}`}><i className={`fab ${video.platform === "instagram" ? "fa-instagram" : "fa-youtube"}`} /> {video.platform === "instagram" ? "Instagram" : "YouTube"}</span>
      <strong>{video.title || "Untitled video"}</strong>
      <small>{video.is_published ? "Visible" : "Hidden"}</small>
      <i className={`fas fa-chevron-${isOpen ? "up" : "down"}`} aria-hidden="true" />
    </button>
    {isOpen && <div className="admin-video-details">
    <div className="admin-video-card-head"><span className={`video-platform-tag ${video.platform}`}>{video.platform === "instagram" ? "Instagram video" : "YouTube video"}</span><a href={video.source_url} target="_blank" rel="noopener noreferrer">Open source <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" /></a></div>
    <div className="admin-video-fields">
      <input aria-label="Video title" maxLength={140} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
      <input aria-label="Video link" type="url" value={draft.source_url} onChange={(event) => setDraft({ ...draft, source_url: event.target.value })} />
      <select aria-label="Video category" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}><option value="training">Training</option><option value="competition">Competition</option></select>
      <input aria-label="Video description" maxLength={500} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Description" />
    </div>
    <div className="admin-video-actions"><button className="admin-mini" type="button" disabled={disabled} onClick={() => onSave({ ...video, ...draft })}>Save</button><button className="admin-mini" type="button" disabled={disabled} onClick={() => onToggle(video)}>{video.is_published ? "Hide" : "Show"}</button><button className="admin-mini danger" type="button" disabled={disabled} onClick={() => onDelete(video)}>Delete</button></div>
    </div>}
  </article>;
}

function PhotoCard({ photo, onSave, onToggle, onDelete, disabled }) {
  const [title, setTitle] = useState(photo.title || "");
  const [caption, setCaption] = useState(photo.caption || "");
  useEffect(() => { setTitle(photo.title || ""); setCaption(photo.caption || ""); }, [photo.title, photo.caption]);
  return <article className={`admin-photo-card${photo.is_published ? "" : " is-hidden"}`}>
    <img src={photo.image_url} alt={photo.title || "Taekwondo photo"} loading="lazy" />
    <div className="photo-card-fields"><input aria-label="Photo title" value={title} onChange={(event) => setTitle(event.target.value)} /><input aria-label="Photo caption" value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Caption" />
      <div className="photo-card-actions"><button className="admin-mini" onClick={() => onSave({ ...photo, title, caption })} disabled={disabled}>Save</button><button className="admin-mini" onClick={() => onToggle(photo)} disabled={disabled}>{photo.is_published ? "Hide" : "Show"}</button><button className="admin-mini danger" onClick={() => onDelete(photo)} disabled={disabled}>Delete</button></div>
    </div>
  </article>;
}

createRoot(document.getElementById("root")).render(<Admin />);
