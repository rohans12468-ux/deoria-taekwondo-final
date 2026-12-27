import { spawn } from "node:child_process";
import { mkdtempSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const chrome =
  process.env.CHROME_PATH ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find(existsSync);
if (!chrome) throw Error("Set CHROME_PATH to a Chromium browser executable.");
const profile = mkdtempSync(join(tmpdir(), "dta-smoke-"));
const options = { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] };
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "14873",
    "--strictPort",
  ],
  options,
);
const browser = spawn(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--disable-crash-reporter",
    "--disable-breakpad",
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    "--user-data-dir=" + profile,
    "about:blank",
  ],
  options,
);
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, label) {
  for (let i = 0; i < 100; i++) {
    try {
      const v = await fn();
      if (v) return v;
    } catch {}
    await delay(100);
  }
  throw Error("Timed out: " + label);
}
let ws;
try {
  await until(
    async () => (await fetch("http://127.0.0.1:14873/")).ok,
    "preview",
  );
  let stderr = "";
  browser.stderr.on("data", (d) => (stderr += d));
  const port = await until(
    () =>
      stderr.match(
        /DevTools listening on ws:\/\/(?:127\.0\.0\.1|localhost):(\d+)/,
      )?.[1],
    "Chrome",
  ).catch((e) => {
    throw Error(e.message + " " + stderr.slice(-1500));
  });
  const targets = await until(async () => {
    const a = await (
      await fetch("http://127.0.0.1:" + port + "/json/list")
    ).json();
    return a.find((t) => t.type === "page");
  }, "page target");
  ws = new WebSocket(targets.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const pending = new Map(),
    errors = [],
    requests = [];
  const call = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, { resolve, reject });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  ws.onmessage = async ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) p?.reject(Error(m.error.message));
      else p?.resolve(m.result);
      return;
    }
    if (m.method === "Runtime.exceptionThrown")
      errors.push(
        m.params.exceptionDetails.exception?.description ||
          m.params.exceptionDetails.text,
      );
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error")
      errors.push(m.params.args.map((a) => a.value || a.description).join(" "));
    if (m.method === "Network.responseReceived" && m.params.response.url.startsWith("http://127.0.0.1:14873/") && m.params.response.status >= 400)
      errors.push(m.params.response.status + " " + m.params.response.url);
    if (m.method === "Fetch.requestPaused") {
      requests.push(m.params.request);
      const body = Buffer.from(
        JSON.stringify({ reply: "नमस्ते! Coach AI test reply." }),
      ).toString("base64");
      await call("Fetch.fulfillRequest", {
        requestId: m.params.requestId,
        responseCode: 200,
        responseHeaders: [{ name: "Content-Type", value: "application/json" }],
        body,
      });
    }
  };
  await call("Runtime.enable");
  await call("Page.enable");
  await call("Network.enable");
  await call("Fetch.enable", {
    patterns: [
      { urlPattern: "*/.netlify/functions/chat", requestStage: "Request" },
    ],
  });
  const evaluate = async (expression) => {
    const r = await call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.text);
    return r.result.value;
  };
  const waitFor = (expression, label) =>
    until(() => evaluate(expression), label);
  const navigate = async (path, selector) => {
    await call("Page.navigate", { url: "http://127.0.0.1:14873" + path });
    await waitFor(
      "!!document.querySelector(" + JSON.stringify(selector) + ")",
      path,
    );
  };
  const click = (selector) =>
    evaluate(
      "document.querySelector(" + JSON.stringify(selector) + ").click()",
    );
  const viewport = (width, height, mobile = false) =>
    call("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
  const checkLinks = async () => {
    const links=await evaluate(`[...document.querySelectorAll('a[href]')].map(a=>({href:a.href,hash:a.hash}))`);
    for(const link of links){
      const url=new URL(link.href);
      if(url.origin!=="http://127.0.0.1:14873")continue;
      const response=await fetch(url.origin+url.pathname+url.search);
      assert.equal(response.status,200,link.href);
    }
  };
  await viewport(1440, 900);
  for (const path of ["/index.html", "/gallery.html", "/poomsae.html", "/other.html", "/videos.html", "/google1190e7af58c3d629.html", "/google3fbf44ca2f19a5ce.html", "/googlede8bfeed1c941bc2.html", "/assets/css/site-polish.css", "/assets/images/president-placeholder.svg"]) {
    const response=await fetch("http://127.0.0.1:14873"+path);
    assert.equal(response.status,200,path);
  }
  await navigate("/", "#chatFab");
  await checkLinks();
  assert(await evaluate('!!document.querySelector("#training-video-range")'));
  await click("#slideNext");
  await waitFor(
    'document.querySelector("#slideCounter").textContent.startsWith("02")',
    "about slideshow",
  );
  await evaluate('window.scrollTo(0,document.querySelector("#about").offsetTop)');
  await waitFor(
    'document.querySelector("#about").classList.contains("visible")',
    "scroll reveal",
  );
  await click("#galleryNext");
  await waitFor(
    '!!document.querySelector(".gallery-dot.active:nth-child(2)")',
    "gallery next",
  );
  await click('.gallery-3d-slide[tabindex="0"]'); // Click the active slide explicitly below.
  if (
    !(await evaluate(
      'document.querySelector("#imgLightbox").classList.contains("active")',
    ))
  ) {
    await evaluate(
      '[...document.querySelectorAll(".gallery-3d-slide")].find(e=>e.style.zIndex==="5").click()',
    );
  }
  await waitFor(
    'document.querySelector("#imgLightbox").classList.contains("active")',
    "home lightbox",
  );
  await click("#imgLightboxClose");
  await click(".program-card");
  await waitFor(
    'document.querySelector("#progModalOverlay").classList.contains("open")',
    "program modal",
  );
  await click("#progModalClose");
  await click("#chatFab");
  await waitFor(
    'document.querySelector("#chatPanel").classList.contains("open")',
    "chat open",
  );
  await evaluate(
    `(()=>{const e=document.querySelector('#cbInput');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'नमस्ते');e.dispatchEvent(new Event('input',{bubbles:true}));})()`,
  );
  await click("#cbSend");
  await waitFor(
    'document.querySelector("#cpMessages").textContent.includes("Coach AI test reply")',
    "chat response",
  );
  assert.equal(requests.length, 1);
  assert.equal(
    JSON.parse(requests[0].postData).history.at(-1).parts[0].text,
    "नमस्ते",
  );
  await click("#cpClose");
  await viewport(390, 844, true);
  await click("#menuBtn");
  await waitFor(
    'document.querySelector("#navLinks").classList.contains("active")',
    "mobile menu",
  );
  await click("#navLinks a");
  await waitFor(
    '!document.querySelector("#navLinks").classList.contains("active")',
    "mobile menu close",
  );
  for (const path of ["/gallery.html", "/poomsae.html", "/other.html"]) {
    await navigate(path, "#galleryGrid .gallery-card");
    await checkLinks();
    await click("#galleryGrid .gallery-card");
    await waitFor(
      'document.querySelector("#popup").classList.contains("active")',
      path + " viewer",
    );
    const first = await evaluate(
      'document.querySelector("#imgCounter").textContent',
    );
    await click("#nextBtn");
    assert.notEqual(
      await evaluate('document.querySelector("#imgCounter").textContent'),
      first,
    );
    await click("#closeBtn");
    await waitFor(
      '!document.querySelector("#popup").classList.contains("active")',
      path + " close",
    );
    console.log("PASS", path, "gallery viewer");
  }
  await navigate("/videos.html?category=training", "#videoGrid");
  await checkLinks();
  assert(await evaluate('document.querySelectorAll(".video-card").length>0'));
  await click('[data-cat="competition"]');
  await waitFor('location.search.includes("competition")', "video category URL");
  console.log(
    "PASS home, mobile navigation, modal, gallery, video filter, mocked chat",
  );
  assert.deepEqual(errors, [], "Browser errors: " + errors.join("\n"));
  console.log("PASS no uncaught browser exceptions or console errors");
} finally {
  ws?.close();
  browser.kill();
  server.kill();
  await delay(500);
  try {
    rmSync(profile, {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 200,
    });
  } catch {}
}
