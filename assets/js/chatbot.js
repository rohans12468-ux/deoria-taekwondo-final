/* ════════════════════════════════════════════════════════════
   CHATBOT.JS — "Coach AI" chat widget
   ════════════════════════════════════════════════════════════
   HOW THIS IS SECURE:
   This file does NOT contain any AI API key. Instead, when the
   visitor sends a message, this file calls our OWN backend
   address: "/.netlify/functions/chat".

   That backend (see netlify/functions/chat.js) is the ONLY
   place the real Gemini key lives — stored as a secret
   "environment variable" on Netlify, never visible to visitors,
   never pushed to GitHub.

   Flow:  Visitor types -> this file -> our backend -> Google AI
          -> our backend -> this file -> shown in the chat box
   ════════════════════════════════════════════════════════════ */

// Address of our own secure backend function (see README.md for setup)
const CHAT_API_URL = "/.netlify/functions/chat";

let cbHistory = [];     // the back-and-forth conversation, sent each time for context
let cbBusy = false;     // true while waiting for a reply (stops double-sends)
let panelOpen = false;
let chatStarted = false;

const fab = document.getElementById('chatFab');
const panel = document.getElementById('chatPanel');
const msgs = document.getElementById('cpMessages');
const cbInput = document.getElementById('cbInput');
const cbSend = document.getElementById('cbSend');

if (fab && panel && msgs && cbInput && cbSend) {
fab.addEventListener('click', () => togglePanel(true));
document.getElementById('cpClose').addEventListener('click', () => {
  togglePanel(false);
  fab.focus();
});
panel.inert = true;

function togglePanel(open) {
  panelOpen = open;
  panel.classList.toggle('open', open);
  panel.setAttribute('aria-hidden', open ? 'false' : 'true');
  panel.inert = !open;
  fab.style.animation = open ? 'none' : '';
  fab.setAttribute('aria-expanded', open ? 'true' : 'false');
  fab.setAttribute('aria-label', open ? 'Close Coach AI chat' : 'Open Coach AI chat');
  if (window.innerWidth < 768) {
    document.body.classList.toggle('chat-open', open);
  } else {
    document.body.classList.remove('chat-open');
  }
  if (open) startChat();
}

/* ---------- Quick-reply suggestion chips ---------- */
const CHIPS = ['🍎 Athlete diet plan', '⚡ Improve my kicks', '🏅 Belt grading tips', '🩹 Injury prevention', '🌍 Olympic qualification', '💪 Training schedule'];

function getTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

/* ---------- Open directly into chat ---------- */
function startChat() {
  cbInput.disabled = false;
  cbSend.disabled = false;
  if (chatStarted) {
    cbInput.focus();
    return;
  }

  chatStarted = true;
  msgs.innerHTML = '';
  appendBotMsg(`<strong>Hi! I'm Coach AI.</strong> 🥋 Ask me about Taekwondo, training, rules, or fitness. Write in any language and I’ll reply in the language you use.`);
  renderChips();
  cbInput.focus();
}

function appendBotMsg(html) {
  const row = document.createElement('div');
  row.className = 'msg-row';
  row.innerHTML = `<div class="msg-av">🥋</div><div class="bubble bot-b">${html}<span class="btime">${getTime()}</span></div>`;
  msgs.appendChild(row);
  scrollMsgs();
}
function appendUserMsg(text) {
  const row = document.createElement('div');
  row.className = 'msg-row user';
  row.innerHTML = `<div class="msg-av">👤</div><div class="bubble user-b">${esc(text)}<span class="btime">${getTime()}</span></div>`;
  msgs.appendChild(row);
  scrollMsgs();
}
function renderChips() {
  const row = document.createElement('div');
  row.className = 'cp-chips';
  row.id = 'cpChips';
  CHIPS.forEach((label) => {
    const chip = document.createElement('button');
    chip.className = 'cp-chip';
    chip.textContent = label;
    chip.onclick = () => {
      row.remove();
      handleSend(label.replace(/^[^\w\u0900-\u097F]+/, '').trim());
    };
    row.appendChild(chip);
  });
  msgs.appendChild(row);
  scrollMsgs();
}
function showTyping() {
  removeTyping();
  const row = document.createElement('div');
  row.className = 'typing-row';
  row.id = 'cbTyping';
  row.innerHTML = `<div class="msg-av">🥋</div><div class="typing-bub"><div class="tdot"></div><div class="tdot"></div><div class="tdot"></div></div>`;
  msgs.appendChild(row);
  scrollMsgs();
}
function removeTyping() {
  const typingRow = document.getElementById('cbTyping');
  if (typingRow) typingRow.remove();
}
function scrollMsgs() {
  setTimeout(() => { msgs.scrollTop = msgs.scrollHeight; }, 60);
}
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// Turns the AI's plain-text reply (with **bold**, bullet points, etc.) into safe HTML
function md2html(t) {
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^#{1,3} (.+)$/gm, '<strong style="display:block;margin-top:8px;color:#f0b429">$1</strong>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>)/g, (m) => `<ul>${m}</ul>`)
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

/* ---------- Talks to OUR backend (not Google directly) ---------- */
async function askCoachAI(userMsg) {
  // Keep the latest context within the serverless function's request limits.
  while (cbHistory.length >= 38) cbHistory.splice(0, 2);
  const historyChars = () => cbHistory.reduce((total, item) => total + (item.parts?.[0]?.text.length || 0), 0);
  while (cbHistory.length > 2 && historyChars() + userMsg.length > 10_000) cbHistory.splice(0, 2);
  cbHistory.push({ role: 'user', parts: [{ text: userMsg }] });

  const res = await fetch(CHAT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      history: cbHistory   // full conversation so far, for context
    })
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || 'Something went wrong reaching Coach AI');
  }

  const data = await res.json();
  const reply = data.reply || '';
  cbHistory.push({ role: 'model', parts: [{ text: reply }] });
  return reply;
}

async function handleSend(forcedText) {
  const text = (forcedText || cbInput.value).trim();
  if (!text || cbBusy) return;

  cbInput.value = '';
  cbInput.style.height = 'auto';
  const chips = document.getElementById('cpChips');
  if (chips) chips.remove();

  appendUserMsg(text);
  cbBusy = true;
  cbSend.disabled = true;
  showTyping();

  try {
    const reply = await askCoachAI(text);
    removeTyping();
    appendBotMsg(md2html(reply));
    if (cbHistory.length % 6 === 0) renderChips();
  } catch (err) {
    removeTyping();
    if (cbHistory[cbHistory.length - 1]?.role === 'user') cbHistory.pop();
    appendBotMsg(`❌ <em>${esc(err.message)}</em> — Please try again.`);
    cbInput.value = text;
  } finally {
    cbBusy = false;
    cbSend.disabled = false;
    cbInput.focus();
  }
}

cbSend.addEventListener('click', () => handleSend());
cbInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});
cbInput.addEventListener('input', () => {
  cbInput.style.height = 'auto';
  cbInput.style.height = Math.min(cbInput.scrollHeight, 100) + 'px';
});
// Close the chat panel if the visitor clicks anywhere outside it
document.addEventListener('click', (e) => {
  if (panelOpen && !panel.contains(e.target) && !fab.contains(e.target)) togglePanel(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && panelOpen) {
    togglePanel(false);
    fab.focus();
  }
});
}
