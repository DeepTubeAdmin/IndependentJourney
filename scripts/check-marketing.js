/* global __dirname */
// Run after npm run build:web. Checks the raw response before hydration.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', 'dist', file), 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]));
const titles = new Set();
const descriptions = new Set();
const pages = new Map();

for (const url of urls) {
  const route = url.pathname;
  const html = read(route === '/' ? 'index.html' : route.slice(1) + '.html');
  assert.equal(html.match(/<h1\b/g)?.length, 1, route);
  assert.ok(html.includes('rel="canonical" href="' + url.href.replace(/\/$/, '') + '"'), route);
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), 'Missing or duplicate title on ' + route);
  assert.ok(description && !descriptions.has(description), 'Missing or duplicate description on ' + route);
  titles.add(title);
  descriptions.add(description);
  pages.set(route, html);
  if (route.startsWith('/surrogacy/')) {
    assert.ok(html.includes('href="/resources/how-to-find-intended-parents"'), route);
    for (const side of ['intended_parent', 'surrogate']) {
      assert.ok(html.includes('role=' + side + '"'), route + ' missing ' + side);
    }
  }
}

for (const route of ['/pricing', '/find-a-surrogate', '/find-intended-parents']) {
  assert.ok(pages.has(route) && read('llms.txt').includes('https://independentjourney.com' + route), route);
  assert.ok(pages.get('/').includes('href="' + route + '"'), route);
}
assert.match(pages.get('/browse'), /Browse surrogates and intended parents/);
assert.match(pages.get('/find-intended-parents'), /href="\/browse\?role=intended_parent"/);
assert.match(pages.get('/find-a-surrogate'), /href="\/browse\?role=surrogate"/);
assert.match(pages.get('/pricing'), /Messaging is currently free for everyone/);
// Check public copy before hydration. A title or a footer link alone is not a guide.
const finder = pages.get('/find-intended-parents');
assert.match(finder, /Choose your own intended parents/);
assert.match(finder, /What should you look for in intended parents/);
assert.equal((finder.match(/<h3\b/g) || []).length >= 8, true, 'Missing finder questions');
assert.match(pages.get('/'), /Independent surrogate matching, on your terms/);
for (const slug of [
  'how-to-find-intended-parents', 'become-an-independent-surrogate',
  'surrogate-compensation', 'surrogate-matching-websites', 'independent-private-surrogacy',
]) {
  const route = '/resources/' + slug;
  assert.ok(pages.get(route)?.includes('href="/find-intended-parents"'), route);
  assert.ok(read('llms.txt').includes('https://independentjourney.com' + route), route);
}
console.log('Marketing checks passed for ' + pages.size + ' pages.');
