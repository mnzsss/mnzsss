import assert from 'node:assert/strict';
import { test } from 'node:test';
import { englishLink, parseItems, replaceBlock } from './latest-posts.mjs';

const item = (n) => `<item><title>Post &amp; ${n}</title><link>https://mnzs.dev/blog/post-${n}/</link></item>`;

test('reads at most five items, in feed order, with entities decoded', () => {
  const items = parseItems(`<rss><channel>${[1, 2, 3, 4, 5, 6].map(item).join('')}</channel></rss>`);
  assert.equal(items.length, 5);
  assert.deepEqual(items[0], { title: 'Post & 1', link: 'https://mnzs.dev/blog/post-1/' });
});

test('maps a post to its English URL', () => {
  assert.equal(englishLink('https://mnzs.dev/blog/x/'), 'https://mnzs.dev/en/blog/x/');
});

test('replaces only the block between the markers, idempotently', () => {
  const readme = 'top\n<!-- BLOG:START -->\nold\n<!-- BLOG:END -->\nbottom\n';
  const once = replaceBlock(readme, ['- a']);
  assert.equal(once, 'top\n<!-- BLOG:START -->\n- a\n<!-- BLOG:END -->\nbottom\n');
  assert.equal(replaceBlock(once, ['- a']), once);
});

test('refuses a README without markers', () => {
  assert.throws(() => replaceBlock('nothing', []), /BLOG markers/);
});
