import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

const today = () => new Date().toISOString().slice(0, 10);
const emptyStudent = () => ({ full_name: "", email: "", student_code: "", belt_rank: "White Belt", joined_on: today(), is_active: true });

export function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [signupRequests, setSignupRequests] = useState([]);
  const [student, setStudent] = useState(emptyStudent());
  const [selectedId, setSelectedId] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [belts, setBelts] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [attForm, setAttForm] = useState({ attendance_date: today(), status: "present", session_name: "Training", coach_note: "" });
  const [beltForm, setBeltForm] = useState({ belt_rank: "", awarded_on: today(), certificate_reference: "", coach_note: "" });
  const [perfForm, setPerfForm] = useState({ recorded_on: today(), category: "technique", score: "", summary: "", coach_note: "" });
  const [busy, setBusy] = useState(false);
  const [recordsVersion, setRecordsVersion] = useState(0);
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const selected = students.find((item) => item.id === selectedId) || null;

  useEffect(() => { refreshStudents(); }, []);
  useEffect(() => {
    let alive = true;
    async function loadRecords() {
      if (!selectedId) { setAttendance([]); setBelts([]); setPerformance([]); return; }
      const [a, b, p] = await Promise.all([
        supabase.from("student_attendance").select("*").eq("student_id", selectedId).order("attendance_date", { ascending: false }),
        supabase.from("student_belt_history").select("*").eq("student_id", selectedId).order("awarded_on", { ascending: false }),
        supabase.from("student_performance").select("*").eq("student_id", selectedId).order("recorded_on", { ascending: false }),
      ]);
      if (!alive) return;
      if (a.error || b.error || p.error) setProblem(a.error?.message || b.error?.message || p.error?.message);
      else { setAttendance(a.data || []); setBelts(b.data || []); setPerformance(p.data || []); }
    }
    loadRecords();
    return () => { alive = false; };
  }, [selectedId, students, recordsVersion]);

  async function refreshStudents() {
    const [profilesResult, requestsResult] = await Promise.all([
      supabase.from("student_profiles").select("*").order("full_name"),
      supabase.from("student_signup_requests").select("id, full_name, email, created_at").eq("status", "pending").order("created_at", { ascending: false }),
    ]);
    if (profilesResult.error) { setProblem(profilesResult.error.message); return; }
    const rows = profilesResult.data || [];
    setStudents(rows);
    const existingEmails = new Set(rows.map((row) => row.email.toLowerCase()));
    if (requestsResult.error) {
      setSignupRequests([]);
      setProblem(`Student profiles loaded, but signup requests could not load. Run supabase/student-approvals.sql in the Supabase SQL Editor. (${requestsResult.error.message})`);
    } else setSignupRequests((requestsResult.data || []).filter((request) => !existingEmails.has(request.email.toLowerCase())));
    if (selectedId && !rows.some((row) => row.id === selectedId)) setSelectedId("");
  }

  async function approveSignup(request) {
    setBusy(true); setProblem(""); setMessage("");
    const { error } = await supabase.rpc("approve_student_signup_request", { p_request_id: request.id });
    if (error) setProblem(error.message);
    else {
      setMessage(`${request.full_name} was approved. Their student profile is ready for sign-in.`);
      await refreshStudents();
    }
    setBusy(false);
  }

  async function rejectSignup(request) {
    setBusy(true); setProblem(""); setMessage("");
    const { error } = await supabase.from("student_signup_requests").update({ status: "rejected", reviewed_at: new Date().toISOString() }).eq("id", request.id).eq("status", "pending");
    if (error) setProblem(error.message);
    else {
      setMessage(`Registration for ${request.email} was marked for follow-up.`);
      await refreshStudents();
    }
    setBusy(false);
  }

  function editStudent(item) {
    setSelectedId(item.id);
    setStudent({ full_name: item.full_name, email: item.email, student_code: item.student_code || "", belt_rank: item.belt_rank, joined_on: item.joined_on || "", is_active: item.is_active });
    setMessage(""); setProblem("");
  }

  async function saveStudent(event) {
    event.preventDefault(); setBusy(true); setProblem(""); setMessage("");
    const row = { ...student, email: student.email.trim().toLowerCase(), student_code: student.student_code.trim() || null };
    const result = selectedId
      ? await supabase.from("student_profiles").update(row).eq("id", selectedId).select("*")
      : await supabase.from("student_profiles").insert(row);
    if (result.error) setProblem(result.error.message);
    else {
      const saved = Array.isArray(result.data) ? result.data[0] : result.data;
      if (saved?.id) setSelectedId(saved.id);
      if (!selectedId) {
        await supabase.from("student_signup_requests").update({ status: "approved", reviewed_at: new Date().toISOString() }).eq("email", row.email).eq("status", "pending");
      }
      setMessage("Student profile saved. The student can use this email to access the student portal.");
      await refreshStudents();
    }
    setBusy(false);
  }

  async function addRecord(table, row, reset, success) {
    if (!selectedId) return;
    setBusy(true); setProblem(""); setMessage("");
    const { error } = await supabase.from(table).insert({ ...row, student_id: selectedId });
    if (error) setProblem(error.message);
    else { reset(); setMessage(success); }
    setBusy(false);
    if (!error && table === "student_belt_history") {
      await supabase.from("student_profiles").update({ belt_rank: row.belt_rank }).eq("id", selectedId);
      await refreshStudents();
    } else if (!error) setRecordsVersion((version) => version + 1);
  }

  async function removeRecord(table, id) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) setProblem(error.message); else setRecordsVersion((version) => version + 1);
  }

  return <section className="admin-panel student-admin-panel">
    <div className="admin-panel-head"><div><span className="admin-eyebrow">STUDENT RECORDS</span><h2>Students, attendance & progress</h2><p>Review new student registrations or add a student profile directly. Then record attendance, belt promotions and coach feedback.</p></div></div>
    {problem && <div className="admin-alert error">{problem}</div>}
    {message && <div className="admin-alert success">{message}</div>}
    <section className="student-approval-list" aria-label="Student registration requests">
      <div className="approval-list-head"><h3>Pending student registrations</h3><span className="count-pill">{signupRequests.length}</span><button className="admin-mini approval-refresh" type="button" disabled={busy} onClick={refreshStudents}>Refresh</button></div>
      {signupRequests.length ? signupRequests.map((request) => <article className="approval-request" key={request.id}>
        <div><strong>{request.full_name}</strong><span>{request.email}</span><small>Requested {new Date(request.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</small></div>
        <div className="approval-actions"><button className="admin-primary" type="button" disabled={busy} onClick={() => approveSignup(request)}>Approve</button><button className="admin-mini danger" type="button" disabled={busy} onClick={() => rejectSignup(request)}>Reject</button></div>
      </article>) : <p className="empty-library">No new registrations are waiting for approval.</p>}
    </section>
    <div className="student-admin-layout">
      <aside className="student-roster">
        <div className="roster-head"><strong>Student list</strong><button className="admin-mini" onClick={() => { setSelectedId(""); setStudent(emptyStudent()); }}>+ New</button></div>
        {students.length ? students.map((item) => <button key={item.id} className={`roster-item${selectedId === item.id ? " active" : ""}`} onClick={() => editStudent(item)}><span>{item.full_name}</span><small>{item.belt_rank}</small></button>) : <p className="empty-library">No student profiles yet.</p>}
      </aside>
      <div className="student-editor">
        <form className="student-profile-form" onSubmit={saveStudent}>
          <h3>{selectedId ? "Edit student profile" : "Add student profile"}</h3>
          <label>Student name<input required value={student.full_name} onChange={(e) => setStudent({ ...student, full_name: e.target.value })} placeholder="Full name" /></label>
          <label>Login email<input type="email" required value={student.email} onChange={(e) => setStudent({ ...student, email: e.target.value })} placeholder="student@example.com" /></label>
          <div className="student-fields-row">
            <label>Student ID<input value={student.student_code} onChange={(e) => setStudent({ ...student, student_code: e.target.value })} placeholder="Optional" /></label>
            <label>Current belt<input required value={student.belt_rank} onChange={(e) => setStudent({ ...student, belt_rank: e.target.value })} placeholder="White Belt" /></label>
          </div>
          <div className="student-fields-row">
            <label>Joined on<input type="date" value={student.joined_on || ""} onChange={(e) => setStudent({ ...student, joined_on: e.target.value })} /></label>
            <label className="student-active-check"><input type="checkbox" checked={student.is_active} onChange={(e) => setStudent({ ...student, is_active: e.target.checked })} /> Active student</label>
          </div>
          <button className="admin-primary" disabled={busy}>{busy ? "Saving…" : selectedId ? "Save profile" : "Add student"}</button>
        </form>
        {selected && <div className="student-record-tools">
          <h3>Records for {selected.full_name}</h3>
          <div className="record-entry-grid">
            <form className="record-form" onSubmit={(e) => { e.preventDefault(); addRecord("student_attendance", attForm, () => setAttForm({ attendance_date: today(), status: "present", session_name: "Training", coach_note: "" }), "Attendance saved."); }}>
              <h4>Attendance</h4><label>Date<input type="date" required value={attForm.attendance_date} onChange={(e) => setAttForm({ ...attForm, attendance_date: e.target.value })} /></label>
              <label>Status<select value={attForm.status} onChange={(e) => setAttForm({ ...attForm, status: e.target.value })}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="excused">Excused</option></select></label>
              <label>Session<input value={attForm.session_name} onChange={(e) => setAttForm({ ...attForm, session_name: e.target.value })} /></label>
              <button className="admin-mini" disabled={busy}>Add attendance</button>
            </form>
            <form className="record-form" onSubmit={(e) => { e.preventDefault(); addRecord("student_belt_history", beltForm, () => setBeltForm({ belt_rank: "", awarded_on: today(), certificate_reference: "", coach_note: "" }), "Belt promotion saved."); }}>
              <h4>Belt promotion</h4><label>New belt<input required value={beltForm.belt_rank} onChange={(e) => setBeltForm({ ...beltForm, belt_rank: e.target.value })} placeholder="Yellow Belt" /></label>
              <label>Awarded on<input type="date" required value={beltForm.awarded_on} onChange={(e) => setBeltForm({ ...beltForm, awarded_on: e.target.value })} /></label>
              <label>Certificate ref. (optional)<input value={beltForm.certificate_reference} onChange={(e) => setBeltForm({ ...beltForm, certificate_reference: e.target.value })} /></label>
              <button className="admin-mini" disabled={busy}>Save promotion</button>
            </form>
            <form className="record-form" onSubmit={(e) => { e.preventDefault(); addRecord("student_performance", perfForm, () => setPerfForm({ recorded_on: today(), category: "technique", score: "", summary: "", coach_note: "" }), "Performance note saved."); }}>
              <h4>Performance note</h4><label>Date<input type="date" required value={perfForm.recorded_on} onChange={(e) => setPerfForm({ ...perfForm, recorded_on: e.target.value })} /></label>
              <label>Area<select value={perfForm.category} onChange={(e) => setPerfForm({ ...perfForm, category: e.target.value })}><option value="technique">Technique</option><option value="poomsae">Poomsae</option><option value="sparring">Sparring</option><option value="fitness">Fitness</option><option value="competition">Competition</option><option value="other">Other</option></select></label>
              <label>Score (optional, 0–100)<input type="number" min="0" max="100" step="0.1" value={perfForm.score} onChange={(e) => setPerfForm({ ...perfForm, score: e.target.value })} /></label>
              <label>Summary<input required value={perfForm.summary} onChange={(e) => setPerfForm({ ...perfForm, summary: e.target.value })} placeholder="What improved?" /></label>
              <label>Coach feedback<input value={perfForm.coach_note} onChange={(e) => setPerfForm({ ...perfForm, coach_note: e.target.value })} placeholder="Next practice focus" /></label>
              <button className="admin-mini" disabled={busy}>Add performance</button>
            </form>
          </div>
          <div className="record-summary-grid">
            <RecordList title={`Attendance (${attendance.length})`} items={attendance} dateField="attendance_date" label={(item) => `${item.status} · ${item.session_name}`} table="student_attendance" onRemove={removeRecord} />
            <RecordList title={`Belt history (${belts.length})`} items={belts} dateField="awarded_on" label={(item) => item.belt_rank} table="student_belt_history" onRemove={removeRecord} />
            <RecordList title={`Performance (${performance.length})`} items={performance} dateField="recorded_on" label={(item) => `${item.category}${item.score === null ? "" : ` · ${item.score}/100`} — ${item.summary}`} table="student_performance" onRemove={removeRecord} />
          </div>
        </div>}
      </div>
    </div>
  </section>;
}

function RecordList({ title, items, dateField, label, table, onRemove }) {
  return <div className="record-list"><h4>{title}</h4>{items.length ? items.map((item) => <div className="record-list-row" key={item.id}><div><strong>{label(item)}</strong><small>{item[dateField]}{item.coach_note ? ` · ${item.coach_note}` : ""}</small></div><button title="Delete record" onClick={() => onRemove(table, item.id)}>×</button></div>) : <p className="empty-library">No records yet.</p>}</div>;
}
