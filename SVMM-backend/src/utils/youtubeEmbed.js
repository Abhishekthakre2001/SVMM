const youtubeHosts = new Set([
  'youtube.com',
  'www.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export function normalizeYoutubeEmbed(value) {
  if (typeof value !== 'string') {
    throw new Error('Provide a YouTube embed URL or iframe code');
  }

  const iframeSource = value.match(
    /<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i,
  );
  const source = (iframeSource?.[1] ?? iframeSource?.[2] ?? iframeSource?.[3] ?? value).trim();

  let url;
  try {
    url = new URL(source);
  } catch {
    throw new Error('Provide a valid YouTube embed URL or iframe code');
  }

  if (
    url.protocol !== 'https:'
    || !youtubeHosts.has(url.hostname.toLowerCase())
    || url.username
    || url.password
    || url.port
  ) {
    throw new Error('Only secure YouTube embed URLs are allowed');
  }

  const match = url.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})\/?$/);
  if (!match) {
    throw new Error('The embed URL must point to a YouTube video');
  }

  return `https://www.youtube-nocookie.com/embed/${match[1]}`;
}
