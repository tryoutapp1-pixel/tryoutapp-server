// Parses and normalizes YouTube links for material videos.
//
// Only known YouTube hosts are accepted, and the video id must match YouTube's
// 11-character format. The embed URL is always built from the parsed id, so an
// arbitrary URL can never reach an iframe `src` on the client.

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const WATCH_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']);
const SHORT_HOSTS = new Set(['youtu.be', 'www.youtu.be']);
const PATH_PREFIXES = ['embed', 'shorts', 'live', 'v'];
const MAX_URL_LENGTH = 255;

/**
 * @typedef {Object} YoutubeVideo
 * @property {string} video_id - 11-character YouTube video id
 * @property {string} url - Canonical watch URL, the form stored in the database
 * @property {string} embed_url - Privacy-enhanced embed URL for an iframe
 */

/**
 * @param {string} videoId
 * @returns {YoutubeVideo}
 */
function fromId(videoId) {
  return {
    video_id: videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    embed_url: `https://www.youtube-nocookie.com/embed/${videoId}`
  };
}

/**
 * Extracts the video id from a YouTube link.
 *
 * Accepts watch?v=, /embed/, /shorts/, /live/, /v/ and youtu.be/ links over
 * http or https. A link without a scheme ("youtu.be/ID") is read as https.
 *
 * @param {unknown} input
 * @returns {YoutubeVideo|null} null when the value is not a valid YouTube video link
 */
function parseYoutube(input) {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw || raw.length > MAX_URL_LENGTH) return null;

  let url;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (url.username || url.password || url.port) return null;

  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);
  let videoId = null;

  if (SHORT_HOSTS.has(host)) {
    videoId = segments[0] ?? null;
  } else if (WATCH_HOSTS.has(host)) {
    if (segments[0] === 'watch' && segments.length === 1) videoId = url.searchParams.get('v');
    else if (PATH_PREFIXES.includes(segments[0]) && segments.length >= 2) videoId = segments[1];
  }

  return videoId && VIDEO_ID.test(videoId) ? fromId(videoId) : null;
}

/**
 * Builds the response shape for a stored `materials.video_url`.
 *
 * @param {string|null|undefined} storedUrl
 * @returns {YoutubeVideo|null}
 */
function toVideo(storedUrl) {
  return storedUrl ? parseYoutube(storedUrl) : null;
}

module.exports = { parseYoutube, toVideo, MAX_URL_LENGTH };
