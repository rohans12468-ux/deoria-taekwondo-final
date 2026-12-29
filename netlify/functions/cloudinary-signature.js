const crypto = require("node:crypto");

function reply(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    body: JSON.stringify(body),
  };
}

function sign(params, secret) {
  const source = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto.createHash("sha1").update(source + secret).digest("hex");
}

async function verifyAdmin(event) {
  const token = event.headers.authorization?.replace(/^Bearer\s+/i, "");
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return false;
  const userResponse = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${token}` },
  });
  if (!userResponse.ok) return false;
  const user = await userResponse.json();
  const adminResponse = await fetch(
    `${url}/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id&limit=1`,
    { headers: { apikey: key, Authorization: `Bearer ${token}` } },
  );
  if (!adminResponse.ok) return false;
  const admins = await adminResponse.json();
  return admins.length > 0;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, { error: "Method not allowed." });
  try {
    if (!(await verifyAdmin(event))) return reply(403, { error: "Admin access required." });
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return reply(503, { error: "Cloudinary upload settings are not configured on the site yet." });
    }
    const body = JSON.parse(event.body || "{}");
    const timestamp = Math.floor(Date.now() / 1000);
    if (body.action === "delete") {
      const publicId = String(body.publicId || "");
      if (!publicId || publicId.length > 300) return reply(400, { error: "Invalid image ID." });
      const params = { public_id: publicId, timestamp };
      const form = new URLSearchParams({ ...params, api_key: apiKey, signature: sign(params, apiSecret) });
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok || result.result !== "ok" && result.result !== "not found") {
        return reply(502, { error: "Cloudinary could not remove this image." });
      }
      return reply(200, { deleted: true });
    }
    const params = { folder: "deoria-taekwondo", timestamp };
    return reply(200, { cloudName, apiKey, timestamp, folder: params.folder, signature: sign(params, apiSecret) });
  } catch {
    return reply(500, { error: "Could not prepare the secure image operation." });
  }
};
