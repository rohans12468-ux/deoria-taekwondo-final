const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be"]);
const INSTAGRAM_HOSTS = new Set(["instagram.com", "www.instagram.com", "m.instagram.com"]);

export function parseVideoLink(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Paste a full YouTube or Instagram video link.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Video links must start with http:// or https://.");

  if (YOUTUBE_HOSTS.has(url.hostname.toLowerCase())) {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = url.hostname.toLowerCase().includes("youtu.be")
      ? parts[0]
      : url.searchParams.get("v") || (parts[0] === "watch" ? null : parts[1]);
    if (!id || !/^[\w-]{11}$/.test(id)) throw new Error("That YouTube link does not contain a valid video ID.");
    return {
      platform: "youtube",
      sourceUrl: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
    };
  }

  if (INSTAGRAM_HOSTS.has(url.hostname.toLowerCase())) {
    const match = url.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i);
    if (!match) throw new Error("Paste a public Instagram post, Reel, or video link.");
    const kind = match[1].toLowerCase();
    const shortcode = match[2];
    return {
      platform: "instagram",
      sourceUrl: `https://www.instagram.com/${kind}/${shortcode}/`,
      embedUrl: `https://www.instagram.com/${kind}/${shortcode}/embed/`,
    };
  }

  throw new Error("Only YouTube and Instagram links are supported.");
}
