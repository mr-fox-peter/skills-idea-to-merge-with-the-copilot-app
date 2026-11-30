import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, loadBookmarks, normalizeUrl } from './bookmarks.js';

test('normalizes scheme-less and HTTPS URLs to the same saved value', () => {
  assert.equal(normalizeUrl('www.example.com'), normalizeUrl('https://www.example.com'));
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  const legacy = JSON.stringify({ links: [{ url: 'https://example.com', slug: 'mona-7fk2' }] });
  const nonArray = JSON.stringify('old bookmarks');

  for (const value of [null, '', 'not json {', legacy, nonArray, JSON.stringify(42)]) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed bookmarks while retaining valid entries', () => {
  const stored = JSON.stringify([
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-1234' },
    { url: 42, slug: 'mona-1234' },
    { url: 'https://example.org/', slug: 'legacy-slug' },
  ]);

  assert.deepEqual(loadBookmarks(stored), [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});

test('generates short base62 slugs with the mona prefix', () => {
  const values = [0, 0.01, 0.1, 0.25, 0.5, 0.99];
  const slug = generateSlug(() => values.shift() ?? 0);

  assert.match(slug, /^mona-[0-9a-zA-Z]{6}$/);
});
