import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';

const origin = 'https://www.left4craft.org';
const folder = '.next/server/pages';
const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
const titles = new Set();
const descriptions = new Set();
const published = [];

assert.ok(readFileSync('public/robots.txt', 'utf8').includes(`Sitemap: ${origin}/sitemap.xml`));
assert.ok(urls.includes(`${origin}/`));

for (const file of globSync('**/*.html', { cwd: folder })) {
	const html = readFileSync(`${folder}/${file}`, 'utf8');
	const head = html.split('</head>')[0];
	const url = origin + (file === 'index.html' ? '/' : `/${file.slice(0, -5)}`);
	if (file !== '404.html' && file !== '500.html') {
		assert.equal(html.match(/<main\b/g)?.length, 1, url);
		assert.equal(html.match(/<h1\b/g)?.length, 1, url);
		assert.equal(html.match(/<canvas\b/g)?.length, 1, url);
		assert.match(head, /<title[^>]*>[^<]+<\/title>/, url);
	}
	if (file === 'index.html') {
		const main = html.split('<main')[1].split('</main>')[0];
		assert.match(main, /mc\.left4craft\.org/);
		assert.match(main, /href="\/join"/);
		assert.match(main, /id="join"/);
		assert.match(main, /id="community"/);
		for (let side = 0; side < 6; side++) {
			const face = `/images/panorama/${side}.jpg`;
			assert.ok(main.includes(`src="${face}"`) && readFileSync(`public${face}`).length, `Missing panorama face ${side}`);
		}
		assert.doesNotMatch(head, /http-equiv="refresh"/i);
	} else {
		const scene = html.match(/\/images\/scenes\/[^"<>]+?\.webp/)?.[0];
		assert.ok(scene && readFileSync(`public${scene}`).length, `Missing static artwork on ${url}`);
	}
	if (head.includes('name="robots" content="noindex"')) {
		assert.ok(!head.includes('rel="canonical"'), file);
		continue;
	}

	published.push(url);
	const title = head.match(/<title[^>]*>([^<]+)<\/title>/)?.[1];
	const description = head.match(/name="description" content="([^"]+)"/)?.[1];
	assert.ok(title && !titles.has(title), `Missing or duplicate title on ${url}`);
	assert.ok(description && !descriptions.has(description), `Missing or duplicate description on ${url}`);
	titles.add(title);
	descriptions.add(description);

	assert.equal(head.match(/rel="canonical"/g)?.length, 1, url);
	assert.ok(head.includes(`rel="canonical" href="${url}"`), url);
	assert.ok(head.includes(`property="og:url" content="${url}"`), url);
	assert.ok(head.includes(`property="og:image" content="${origin}/`), url);
}

assert.deepEqual(published.sort(), urls.sort(), 'Sitemap must match the indexable static pages');
console.log(`Verified ${published.length} indexable pages and the sitemap.`);
