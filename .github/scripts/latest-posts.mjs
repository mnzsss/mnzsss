// Rewrites the README block between the BLOG markers with the latest posts of the mnzs.dev feed.
import { readFile, writeFile } from 'node:fs/promises';

const FEED = 'https://mnzs.dev/rss.xml';
const LIMIT = 5;
const START = '<!-- BLOG:START -->';
const END = '<!-- BLOG:END -->';

const decode = (text) =>
  text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" })[name]);

export const parseItems = (xml) =>
  [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, LIMIT).map(([, item]) => ({
    title: decode(item.match(/<title>([\s\S]*?)<\/title>/)[1]),
    link: decode(item.match(/<link>([\s\S]*?)<\/link>/)[1]),
  }));

// A post with an English version at /en/blog/<slug>/ links there instead.
export const englishLink = (link) => link.replace('https://mnzs.dev/blog/', 'https://mnzs.dev/en/blog/');

export const replaceBlock = (readme, lines) => {
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start < 0 || end < start) throw new Error('README is missing the BLOG markers.');
  return `${readme.slice(0, start + START.length)}\n${lines.join('\n')}\n${readme.slice(end)}`;
};

const hasPage = async (url) => (await fetch(url, { method: 'HEAD' })).ok;

if (import.meta.url === `file://${process.argv[1]}`) {
  const response = await fetch(FEED);
  if (!response.ok) throw new Error(`${FEED} answered ${response.status}.`);
  const lines = [];
  for (const { title, link } of parseItems(await response.text())) {
    const english = englishLink(link);
    lines.push(`- [${title}](${(await hasPage(english)) ? english : link})`);
  }
  const path = process.argv[2] ?? 'README.md';
  await writeFile(path, replaceBlock(await readFile(path, 'utf8'), lines));
}
