const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const storageKey = "deoria-tkd-supabase-session";

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "null");
  } catch {
    return null;
  }
}

let session = typeof localStorage === "undefined" ? null : readSession();
const listeners = new Set();
function saveSession(next) {
  session = next;
  if (typeof localStorage !== "undefined") {
    if (next) localStorage.setItem(storageKey, JSON.stringify(next));
    else localStorage.removeItem(storageKey);
  }
  for (const listener of listeners) listener("SESSION_CHANGED", next);
}

async function refreshSession() {
  if (!session?.refresh_token) return null;
  const response = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: publishableKey },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });
  const next = response.ok ? await response.json() : null;
  if (next) {
    next.expires_at = next.expires_at || Math.floor(Date.now() / 1000) + next.expires_in;
    saveSession(next);
  } else saveSession(null);
  return next;
}

async function accessToken() {
  if (!session) return publishableKey;
  if (session.expires_at && session.expires_at < Math.floor(Date.now() / 1000) + 30) {
    const next = await refreshSession();
    return next?.access_token || publishableKey;
  }
  return session.access_token || publishableKey;
}

class RestQuery {
  constructor(table) {
    this.table = table;
    this.params = new URLSearchParams();
    this.method = "GET";
    this.body = undefined;
    this.prefer = "";
    this.returnRows = true;
    this.single = false;
  }
  select(columns = "*") { this.params.set("select", columns); return this; }
  eq(column, value) { this.params.set(column, `eq.${value}`); return this; }
  order(column, { ascending = true } = {}) {
    const previous = this.params.get("order");
    this.params.set("order", `${previous ? `${previous},` : ""}${column}.${ascending ? "asc" : "desc"}`);
    return this;
  }
  limit(count) { this.params.set("limit", String(count)); return this; }
  maybeSingle() { this.single = true; return this; }
  insert(body) { this.method = "POST"; this.body = body; this.prefer = "return=representation"; return this; }
  upsert(body, { onConflict, ignoreDuplicates = false } = {}) {
    this.method = "POST"; this.body = body;
    if (onConflict) this.params.set("on_conflict", onConflict);
    this.prefer = `resolution=${ignoreDuplicates ? "ignore" : "merge"}-duplicates,return=representation`;
    return this;
  }
  update(body) { this.method = "PATCH"; this.body = body; this.prefer = "return=representation"; return this; }
  delete() { this.method = "DELETE"; this.prefer = "return=minimal"; this.returnRows = false; return this; }
  then(resolve, reject) { return this.run().then(resolve, reject); }
  async run() {
    try {
      const token = await accessToken();
      const response = await fetch(`${url}/rest/v1/${this.table}?${this.params}`, {
        method: this.method,
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...(this.prefer ? { Prefer: this.prefer } : {}),
        },
        ...(this.body !== undefined ? { body: JSON.stringify(this.body) } : {}),
      });
      const payload = response.status === 204 ? null : await response.json().catch(() => null);
      if (!response.ok) return { data: null, error: new Error(payload?.message || payload?.msg || "Database request failed") };
      return { data: this.single ? (Array.isArray(payload) ? payload[0] || null : payload) : payload, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
}

async function authRequest(path, options = {}) {
  const response = await fetch(`${url}/auth/v1/${path}`, {
    ...options,
    headers: { apikey: publishableKey, "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || data.error_description || "Authentication failed");
  return data;
}

export const supabase = url && publishableKey ? {
  from: (table) => new RestQuery(table),
  auth: {
    async getSession() {
      if (session?.expires_at && session.expires_at < Math.floor(Date.now() / 1000) + 30) await refreshSession();
      return { data: { session }, error: null };
    },
    onAuthStateChange(callback) {
      listeners.add(callback);
      return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
    },
    async signInWithPassword({ email, password }) {
      const next = await authRequest("token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password }) });
      next.expires_at = next.expires_at || Math.floor(Date.now() / 1000) + next.expires_in;
      saveSession(next);
      return { data: { session: next, user: next.user }, error: null };
    },
    async signUp({ email, password, options = {} }) {
      const redirectTo = options.emailRedirectTo;
      const path = redirectTo ? `signup?redirect_to=${encodeURIComponent(redirectTo)}` : "signup";
      const next = await authRequest(path, { method: "POST", body: JSON.stringify({ email, password }) });
      if (next.access_token) {
        next.expires_at = next.expires_at || Math.floor(Date.now() / 1000) + (next.expires_in || 3600);
        saveSession(next);
      }
      return { data: { session: next.access_token ? next : null, user: next.user || null }, error: null };
    },
    async signOut() {
      if (session?.access_token) {
        await fetch(`${url}/auth/v1/logout`, { method: "POST", headers: { apikey: publishableKey, Authorization: `Bearer ${session.access_token}` } }).catch(() => {});
      }
      saveSession(null);
      return { error: null };
    },
  },
} : null;
