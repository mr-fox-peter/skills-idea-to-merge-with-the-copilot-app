const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SLUG_PATTERN = /^mona-[0-9a-zA-Z]{4,8}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError('Enter a web address to save.');
  }

  const input = value.trim();
  const scheme = input.match(/^([a-z][a-z\d+.-]*):/i);
  const hasPort = /^[^:/?#]+:\d+(?:[/?#]|$)/.test(input);

  if (scheme && !hasPort && !['http', 'https'].includes(scheme[1].toLowerCase())) {
    throw new TypeError('Only HTTP and HTTPS web addresses can be saved.');
  }

  const candidate = scheme && !hasPort ? input : `https://${input}`;
  let url;
  try {
    url = new URL(candidate);
  } catch {
    throw new TypeError('Enter a valid web address.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TypeError('Only HTTP and HTTPS web addresses can be saved.');
  }

  return url.href;
}

export function generateSlug(random = Math.random) {
  let suffix = '';
  for (let index = 0; index < 6; index += 1) {
    suffix += BASE62[Math.floor(random() * BASE62.length)];
  }
  return `mona-${suffix}`;
}

function isBookmark(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.url !== 'string' || typeof value.slug !== 'string' || !SLUG_PATTERN.test(value.slug)) {
    return false;
  }

  try {
    const url = new URL(value.url);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  try {
    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBookmark).map(({ url, slug }) => ({ url, slug }));
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
