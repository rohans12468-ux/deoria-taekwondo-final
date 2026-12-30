import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./lib/supabase.js";
import "./student.css";

const displayDate = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

function StudentPortal() {
  const [session, setSession] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState(() => new URLSearchParams(window.location.search).get("mode") === "signup" ? "signup" : "login");
  const [profile, setProfile] = useState(null);
  const [signupRequest, setSignupRequest] = useState(null);
  const [requestVersion, setRequestVersion] = useState(0);
  const [attendance, setAttendance] = useState([]);
  const [belts, setBelts] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadStudent() {
      setLoaded(false); setProfile(null); setSignupRequest(null); setAttendance([]); setBelts([]); setPerformance([]); setError("");
      if (!session?.user?.email || !supabase) { setLoaded(true); return; }
      const { data: student, error: studentError } = await supabase.from("student_profiles").select("*").eq("email", session.user.email.toLowerCase()).maybeSingle();
      if (!alive) return;
      if (studentError) { setError(studentError.message); setLoaded(true); return; }
      if (!student) {
        const { data: request, error: requestError } = await supabase.from("student_signup_requests").select("status, created_at").eq("email", session.user.email.toLowerCase()).order("created_at", { ascending: false }).limit(1).maybeSingle();
        if (!alive) return;
        if (requestError) setError(requestError.message);
        setSignupRequest(request || null);
        setLoaded(true);
        return;
      }
      const [a, b, p] = await Promise.all([
        supabase.from("student_attendance").select("*").eq("student_id", student.id).order("attendance_date", { ascending: false }),
        supabase.from("student_belt_history").select("*").eq("student_id", student.id).order("awarded_on", { ascending: false }),
        supabase.from("student_performance").select("*").eq("student_id", student.id).order("recorded_on", { ascending: false }),
      ]);
      if (!alive) return;
      if (a.error || b.error || p.error) setError(a.error?.message || b.error?.message || p.error?.message || "Could not load student records.");
      setProfile(student); setAttendance(a.data || []); setBelts(b.data || []); setPerformance(p.data || []); setLoaded(true);
    }
    loadStudent();
    return () => { alive = false; };
  }, [session, requestVersion]);

  const attendanceStats = useMemo(() => {
    const counted = attendance.filter((item) => item.status !== "excused");
    const attended = counted.filter((item) => item.status === "present" || item.status === "late").length;
    return { attended, total: counted.length, rate: counted.length ? Math.round((attended / counted.length) * 100) : 0 };
  }, [attendance]);

  async function submitAuth(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const result = mode === "login"
        ? await supabase.auth.signInWithPassword({ email: normalizedEmail, password })
        : await supabase.auth.signUp({
          email: normalizedEmail, password,
          options: { emailRedirectTo: "https://deoria-taekwondo.netlify.app/student.html" },
        });
      if (result.error) throw result.error;
      if (mode === "signup") {
        const { error: requestError } = await supabase.from("student_signup_requests").insert({ email: normalizedEmail, full_name: fullName.trim() });
        if (requestError) throw new Error(`Your account was created, but the approval request could not be submitted: ${requestError.message}. Please contact the association.`);
        setMessage(result.data.session
          ? "Request sent. Please wait for the association admin to approve your student profile."
          : "Confirmation email sent and approval request submitted. Confirm your email, then wait for the association admin to approve your student profile.");
        if (result.data.session) setRequestVersion((version) => version + 1);
      }
    } catch (authError) { setError(authError.message || "Could not sign in."); }
    finally { setBusy(false); }
  }

  async function logout() { await supabase?.auth.signOut(); setProfile(null); setMessage(""); setError(""); }

  if (!supabase) return <main className="student-auth-page"><div className="student-auth-card"><h1>Student portal</h1><p>Supabase settings are missing. Check the local `.env.local` file and restart the site.</p></div></main>;

  if (!session) return <main className="student-auth-page">
    <a className="student-back" href="index.html"><i className="fas fa-arrow-left" /> Back to website</a>
    <section className="student-auth-card">
      <div className="student-auth-mark">🥋</div><span className="student-eyebrow">DEORIA TAEKWONDO ASSOCIATION</span>
      <h1>{mode === "login" ? "Student portal" : "Create student login"}</h1>
      <p>Check your attendance, belt progress and coach feedback.</p>
      <form onSubmit={submitAuth}>
        {mode === "signup" && <label>Student name<input type="text" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required /></label>}
        <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Password<input type="password" minLength="8" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <div className="student-message error">{error}</div>}
        {message && <div className="student-message success">{message}</div>}
        <button className="student-primary" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="student-switch">{mode === "login" ? "First visit?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setMessage(""); }}>{mode === "login" ? "Create login" : "Sign in"}</button></p>
      <small>New student registrations are reviewed by the association before the student portal is enabled.</small>
    </section>
  </main>;

  if (!loaded) return <main className="student-loading">Loading your student dashboard…</main>;
  if (!profile) return <main className="student-auth-page"><section className="student-auth-card student-no-profile"><div className="student-auth-mark">{signupRequest?.status === "pending" ? "⏳" : "🔎"}</div><span className="student-eyebrow">STUDENT RECORD</span><h1>{signupRequest?.status === "pending" ? "Awaiting approval" : signupRequest?.status === "rejected" ? "Contact the association" : "Profile not found"}</h1><p>{signupRequest?.status === "pending" ? `Your registration for ${session.user.email} has been received. Please wait for the association admin to approve it.` : signupRequest?.status === "rejected" ? `The registration for ${session.user.email} needs follow-up. Please contact your coach or the association.` : error || `There is no student profile linked to ${session.user.email}. Ask your coach to add this email or submit a new student registration.`}</p>{signupRequest?.status === "pending" && <button className="student-secondary" onClick={() => setRequestVersion((version) => version + 1)}>Check approval</button>}<button className="student-secondary" onClick={logout}>Sign out</button></section></main>;

  return <main className="student-dashboard">
    <header className="student-topbar"><a className="student-brand" href="index.html"><span>🥋</span><span>Deoria Taekwondo <small>STUDENT PORTAL</small></span></a><div><span className="student-signed-email">{session.user.email}</span><button className="student-secondary" onClick={logout}>Sign out</button></div></header>
    <div className="student-main">
      <div className="student-welcome"><div><span className="student-eyebrow">YOUR TRAINING PROFILE</span><h1>Welcome, {profile.full_name.split(" ")[0]}</h1><p>Your Taekwondo training records and progress at a glance.</p></div><span className={`student-status${profile.is_active ? " active" : " inactive"}`}>{profile.is_active ? "Active student" : "Contact your coach"}</span></div>
      {error && <div className="student-message error">{error}</div>}
      {!profile.is_active && <div className="student-message warning">Your profile is currently inactive. Contact the association if you think this is an error.</div>}
      <section className="student-stat-grid">
        <article className="student-stat-card belt-stat"><span className="stat-icon">🥋</span><div><small>CURRENT BELT</small><strong>{profile.belt_rank || "Not recorded"}</strong><span>{profile.student_code || "Student"}</span></div></article>
        <article className="student-stat-card"><span className="stat-icon">📅</span><div><small>ATTENDANCE</small><strong>{attendanceStats.rate}%</strong><span>{attendanceStats.attended} of {attendanceStats.total} sessions attended</span></div></article>
        <article className="student-stat-card"><span className="stat-icon">🏅</span><div><small>BELT MILESTONES</small><strong>{belts.length}</strong><span>Promotions recorded</span></div></article>
        <article className="student-stat-card"><span className="stat-icon">📈</span><div><small>COACH NOTES</small><strong>{performance.length}</strong><span>Progress updates</span></div></article>
      </section>
      <div className="student-content-grid">
        <section className="student-card"><div className="student-card-head"><div><span className="student-eyebrow">TRAINING LOG</span><h2>Recent attendance</h2></div><span className="student-card-count">{attendance.length} total</span></div>
          {attendance.length ? <div className="student-table-wrap"><table><thead><tr><th>Date</th><th>Session</th><th>Status</th><th>Coach note</th></tr></thead><tbody>{attendance.slice(0, 12).map((item) => <tr key={item.id}><td>{displayDate(item.attendance_date)}</td><td>{item.session_name}</td><td><span className={`attendance-badge ${item.status}`}>{item.status}</span></td><td>{item.coach_note || "—"}</td></tr>)}</tbody></table></div> : <div className="student-empty">Attendance records will show here once your coach adds them.</div>}
        </section>
        <section className="student-card"><div className="student-card-head"><div><span className="student-eyebrow">BELT JOURNEY</span><h2>Rank history</h2></div></div>
          {belts.length ? <div className="belt-timeline">{belts.map((item, index) => <article className="belt-timeline-item" key={item.id}><span className="belt-dot">{index === 0 ? "✦" : "•"}</span><div><strong>{item.belt_rank}</strong><small>{displayDate(item.awarded_on)}</small>{item.certificate_reference && <small>Certificate: {item.certificate_reference}</small>}{item.coach_note && <p>{item.coach_note}</p>}</div></article>)}</div> : <div className="student-empty">Your belt promotions will appear here.</div>}
        </section>
      </div>
      <section className="student-card student-performance-card"><div className="student-card-head"><div><span className="student-eyebrow">COACH FEEDBACK</span><h2>Performance & progress</h2></div></div>
        {performance.length ? <div className="performance-list">{performance.map((item) => <article className="performance-item" key={item.id}><div className="performance-date">{displayDate(item.recorded_on)}</div><div className="performance-copy"><span className="performance-category">{item.category.replace("_", " ")}</span><h3>{item.summary}</h3>{item.coach_note && <p>{item.coach_note}</p>}</div>{item.score !== null && <div className="performance-score"><strong>{item.score}</strong><span>/ 100</span></div>}</article>)}</div> : <div className="student-empty">Coach notes and performance updates will appear here.</div>}
      </section>
      <footer className="student-footer">Questions about a record? Contact your coach or the Deoria Taekwondo Association.</footer>
    </div>
  </main>;
}

createRoot(document.getElementById("root")).render(<StudentPortal />);
