import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./lib/supabase.js";
import { images as galleryImages } from "./generated/gallery.jsx";
import { images as poomsaeImages } from "./generated/poomsae.jsx";
import { images as otherImages } from "./generated/other.jsx";
import { aboutSlides as defaultAboutSlides } from "./generated/index.jsx";
import { AdminStudents } from "./admin-students.jsx";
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
  const [hero, setHero] = useState(null);
  const [aboutPhotoSlides, setAboutPhotoSlides] = useState(defaultAboutSlides);
  const [category, setCategory] = useState("gallery");
  const [aboutSlot, setAboutSlot] = useState("0");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);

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
      const [heroResult, aboutResult] = await Promise.all([
        supabase.from("site_settings").select("value").eq("key", "home_hero_image").maybeSingle(),
        supabase.from("site_settings").select("value").eq("key", "about_slides").maybeSingle(),
      ]);
      if (alive) {
        setHero(heroResult.data?.value || null);
        if (Array.isArray(aboutResult.data?.value) && aboutResult.data.value.length) setAboutPhotoSlides(aboutResult.data.value);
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
        const slot = Number(aboutSlot);
        const current = aboutPhotoSlides[slot] || {};
        const label = title.trim() || current.label || `About photo ${slot + 1}`;
        const nextSlides = aboutPhotoSlides.map((slide, index) => index === slot ? {
          ...slide, src: asset.secure_url, public_id: asset.public_id,
          alt: label, label, sub: caption.trim() || current.sub || "Deoria Taekwondo",
        } : slide);
        const { error: saveError } = await supabase.from("site_settings").upsert({ key: "about_slides", value: nextSlides }, { onConflict: "key" });
        if (saveError) throw saveError;
        setAboutPhotoSlides(nextSlides);
        setNotice(`About slideshow photo ${slot + 1} updated.`);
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
        <div className="admin-heading"><div><span className="admin-eyebrow">CONTENT MANAGEMENT</span><h1>Website photos</h1><p>Upload once here; the website updates from the database.</p></div><a className="admin-secondary link-button" href="index.html">View website <i className="fas fa-arrow-up-right-from-square" /></a></div>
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
          <div className="admin-panel-head"><div><span className="admin-eyebrow">ABOUT DEORIA</span><h2>Homepage slideshow photos</h2><p>These five photos rotate in the About Deoria section. Choose a slide in the upload form below to replace its photo.</p></div></div>
          <div className="about-admin-slides">{aboutPhotoSlides.map((slide, index) => <article className="about-admin-slide" key={`${index}-${slide.src}`}><img src={slide.src} alt={slide.alt || slide.label || `About slide ${index + 1}`} /><div><strong>Slide {String(index + 1).padStart(2, "0")}</strong><span>{slide.label || "About Deoria"}</span></div></article>)}</div>
        </section>
        <section className="admin-panel upload-panel">
          <div className="admin-panel-head"><div><span className="admin-eyebrow">ADD CONTENT</span><h2>Upload a photo</h2><p>Choose where it should appear and add a title or caption.</p></div></div>
          <form className="upload-form" onSubmit={upload}>
            <label>Show this photo in<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="gallery">Photos gallery</option><option value="poomsae">Poomsae event</option><option value="other">Other photos</option><option value="home">Homepage main cover</option><option value="about">About slideshow</option></select></label>
            {category === "about" && <label>Replace slide<select value={aboutSlot} onChange={(event) => setAboutSlot(event.target.value)}>{aboutPhotoSlides.map((slide, index) => <option key={index} value={index}>Slide {index + 1} — {slide.label || "About Deoria"}</option>)}</select></label>}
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
            <div className="photo-group" key={key}><h3>{label} <span>{grouped[key].length}</span></h3>
              {grouped[key].length ? <div className="admin-photo-grid">{grouped[key].map((photo) => <PhotoCard key={photo.id} photo={photo} onSave={savePhoto} onToggle={togglePublished} onDelete={removePhoto} disabled={busy} />)}</div> : <p className="empty-library">No managed photos in this section yet.</p>}
            </div>
          ))}
        </section>
        <AdminStudents />
        <p className="admin-footer-note">Photo files are stored in Cloudinary. Titles, categories, visibility and the homepage image setting are stored in Supabase.</p>
      </div>
    </main>
  );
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
