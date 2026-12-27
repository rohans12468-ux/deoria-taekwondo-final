import React, { useEffect, useRef, useState } from "react";

const chips = [
  "🍎 Athlete diet plan",
  "⚡ Improve my kicks",
  "🏅 Belt grading tips",
  "🩹 Injury prevention",
  "🌍 Olympic qualification",
  "💪 Training schedule",
];
const time = () =>
  new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
function ReplyText({ text }) {
  // Keep provider text escaped while rendering the original chat formatting.
  const inline = (line) =>
    line
      .split(/(\*\*.+?\*\*|\*.+?\*)/g)
      .map((part, j) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={j}>{part.slice(2, -2)}</strong>
        ) : part.startsWith("*") && part.endsWith("*") ? (
          <em key={j}>{part.slice(1, -1)}</em>
        ) : (
          part
        ),
      );
  return String(text)
    .split("\n")
    .map((line, i) => {
      const heading = line.match(/^#{1,3} (.+)$/),
        item = line.match(/^- (.+)$/);
      return (
        <React.Fragment key={i}>
          {i > 0 && <br />}
          {heading ? (
            <strong
              style={{ display: "block", marginTop: 8, color: "#f0b429" }}
            >
              {inline(heading[1])}
            </strong>
          ) : item ? (
            <ul>
              <li>{inline(item[1])}</li>
            </ul>
          ) : (
            inline(line)
          )}
        </React.Fragment>
      );
    });
}
export function Chat() {
  const [open, setOpen] = useState(false),
    [started, setStarted] = useState(false),
    [messages, setMessages] = useState([]),
    [value, setValue] = useState(""),
    [busy, setBusy] = useState(false),
    [suggest, setSuggest] = useState(false),
    [nudge, setNudge] = useState(false);
  const input = useRef(null),
    fab = useRef(null),
    panel = useRef(null),
    bottom = useRef(null),
    history = useRef([]),
    busyRef = useRef(false);
  useEffect(() => {
    let hide;
    let timer;
    try {
      if (!localStorage.getItem("dta_ai_nudge_seen"))
        timer = setTimeout(() => {
          setNudge(true);
          localStorage.setItem("dta_ai_nudge_seen", "1");
          hide = setTimeout(() => setNudge(false), 8000);
        }, 10000);
    } catch {}
    return () => {
      clearTimeout(timer);
      clearTimeout(hide);
    };
  }, []);
  useEffect(() => {
    if (open) {
      setNudge(false);
      if (!started) {
        setStarted(true);
        setSuggest(true);
        setMessages([
          {
            role: "model",
            text: "Hi! I'm Coach AI. 🥋 Ask me about Taekwondo, training, rules, or fitness. Write in any language and I’ll reply in the language you use.",
            time: time(),
            welcome: true,
          },
        ]);
      }
      input.current?.focus();
    }
    document.body.classList.toggle(
      "chat-open",
      open && window.innerWidth < 768,
    );
    return () => document.body.classList.remove("chat-open");
  }, [open, started]);
  useEffect(() => {
    if (open && bottom.current) {
      const messagesPane = bottom.current.parentElement;
      messagesPane.scrollTop = messagesPane.scrollHeight;
    }
  }, [messages, busy, suggest, open]);
  useEffect(() => {
    if (!open) return;
    const click = (e) => {
      if (
        !panel.current?.contains(e.target) &&
        !fab.current?.contains(e.target)
      )
        setOpen(false);
    };
    const key = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        fab.current?.focus();
      }
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  async function send(raw) {
    const text = (raw ?? value).trim();
    if (!text || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setValue("");
    setSuggest(false);
    setMessages((m) => [...m, { role: "user", text, time: time() }]);
    const h = history.current;
    while (h.length >= 38) h.splice(0, 2);
    while (
      h.length > 2 &&
      h.reduce((n, x) => n + x.parts[0].text.length, 0) + text.length > 10000
    )
      h.splice(0, 2);
    h.push({ role: "user", parts: [{ text }] });
    try {
      const res = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: h }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data.error || "Something went wrong reaching Coach AI");
      const reply = data.reply || "";
      h.push({ role: "model", parts: [{ text: reply }] });
      setMessages((m) => [...m, { role: "model", text: reply, time: time() }]);
      if (h.length % 6 === 0) setSuggest(true);
    } catch (err) {
      if (h.at(-1)?.role === "user") h.pop();
      setMessages((m) => [
        ...m,
        {
          role: "model",
          text: "❌ " + err.message + " — Please try again.",
          time: time(),
        },
      ]);
      setValue(text);
    } finally {
      busyRef.current = false;
      setBusy(false);
      input.current?.focus();
    }
  }
  const close = () => {
    setOpen(false);
    fab.current?.focus();
  };
  return (
    <>
      <button
        className="chat-fab"
        id="chatFab"
        type="button"
        ref={fab}
        aria-label={open ? "Close Coach AI chat" : "Open Coach AI chat"}
        aria-expanded={open}
        aria-controls="chatPanel"
        style={{ animation: open ? "none" : undefined }}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="fab-icon">🥋</span>
        <div className="fab-notif">AI</div>
        <div className="fab-tip">Ask Coach AI 💬</div>
      </button>
      <div
        className={"fab-nudge" + (nudge && !open ? " show" : "")}
        id="fabNudge"
      >
        <button
          type="button"
          className="fn-close"
          id="fabNudgeClose"
          aria-label="Dismiss Coach AI tip"
          onClick={() => setNudge(false)}
        >
          <i className="fas fa-times" aria-hidden="true" />
        </button>{" "}
        👋 Hey! I'm Coach AI — ask me anything about Taekwondo training here.
      </div>
      <div
        className={"chat-panel" + (open ? " open" : "")}
        id="chatPanel"
        role="dialog"
        aria-label="Coach AI chat"
        aria-hidden={!open}
        inert={!open}
        ref={panel}
      >
        <div className="cp-header">
          <div className="cp-avatar">
            🥋
            <div className="cp-online" />
          </div>
          <div className="cp-info">
            <h4>COACH AI</h4>
            <span>DEORIA TAEKWONDO</span>
          </div>
          <div className="cp-actions">
            <button
              type="button"
              className="cp-close"
              id="cpClose"
              aria-label="Close chat"
              onClick={close}
            >
              <i className="fas fa-times" />
            </button>
          </div>
        </div>
        <div
          className="cp-messages"
          id="cpMessages"
          aria-live="polite"
          aria-relevant="additions text"
        >
          {messages.map((m, i) => (
            <div
              key={i}
              className={"msg-row" + (m.role === "user" ? " user" : "")}
            >
              <div className="msg-av">{m.role === "user" ? "👤" : "🥋"}</div>
              <div
                className={"bubble " + (m.role === "user" ? "user-b" : "bot-b")}
              >
                {m.welcome ? (
                  <>
                    <strong>Hi! I'm Coach AI.</strong> 🥋 Ask me about
                    Taekwondo, training, rules, or fitness. Write in any
                    language and I’ll reply in the language you use.
                  </>
                ) : (
                  <ReplyText text={m.text} />
                )}
                <span className="btime">{m.time}</span>
              </div>
            </div>
          ))}
          {suggest && (
            <div className="cp-chips" id="cpChips">
              {chips.map((c) => (
                <button
                  key={c}
                  className="cp-chip"
                  onClick={() =>
                    send(c.replace(/^[^\w\u0900-\u097F]+/, "").trim())
                  }
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {busy && (
            <div className="typing-row" id="cbTyping">
              <div className="msg-av">🥋</div>
              <div className="typing-bub">
                <div className="tdot" />
                <div className="tdot" />
                <div className="tdot" />
              </div>
            </div>
          )}
          <div ref={bottom} />
        </div>
        <div className="cp-footer">
          <div className="cp-input-row">
            <textarea
              id="cbInput"
              ref={input}
              placeholder="Ask Coach AI in any language..."
              aria-label="Message Coach AI"
              maxLength={2000}
              rows={1}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height =
                  Math.min(e.target.scrollHeight, 100) + "px";
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <button
              className="cb-send"
              id="cbSend"
              type="button"
              aria-label="Send message"
              disabled={busy}
              onClick={() => send()}
            >
              <i className="fas fa-paper-plane" aria-hidden="true" />
            </button>
          </div>
          <p className="cp-hint">
            AI may be wrong. Messages go to an AI provider; don’t share personal
            details. Consult a clinician about injuries.
          </p>
        </div>
      </div>
    </>
  );
}
