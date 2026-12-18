import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { modes } from '../components/tour/tour.js';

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
	const mode = modes.find((stop) => origin + stop.path === url);
	for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
		assert.match(img, /draggable="false"/, `Draggable image on ${url}`);
		assert.match(img, /\balt="/, `Missing image alt attribute on ${url}`);
	}
	const header = html.match(/<header class="l4c-header">.*?<\/header>/s)?.[0];
	assert.ok(header, `Missing site navigation on ${url}`);
	assert.deepEqual(
		Array.from(header.matchAll(/<a\b[^>]*>([^<]+)<\/a>/g), ([, text]) => text),
		['Game modes', 'Vote', 'Shop', 'Wiki', 'Discord'],
		url
	);
	assert.match(header.replaceAll('<!-- -->', ''), />Play now</, url);
	assert.doesNotMatch(header, /switch-tour|Log in|Account/, url);
	if (file !== '404.html' && file !== '500.html') {
		assert.equal(html.match(/<main\b/g)?.length, 1, url);
		assert.equal(html.match(/<h1\b/g)?.length, 1, url);
		if (!mode) assert.equal(html.match(/<canvas\b/g)?.length, 1, url);
		assert.match(head, /<title[^>]*>[^<]+<\/title>/, url);
	}
	const main = html.split('<main')[1]?.split('</main>')[0];
	if (file === 'index.html' || file === 'join.html') {
		const views = file === 'index.html' ? main.split('class="home-content"') : [main];
		if (file === 'index.html') assert.equal(views.length, 2);
		for (const stop of modes) {
			for (const view of views) assert.ok(view.includes(`href="${stop.path}"`), `Check links to ${stop.path} in ${file}`);
		}
	}
	if (file === 'index.html') {
		const tourHeader = main.match(/<header>.*?<\/header>/s)?.[0];
		assert.ok(tourHeader?.includes('Classic site'), 'Missing tour navigation');
		assert.doesNotMatch(tourHeader, />(Vote|Shop|Wiki|Discord)</);
		assert.match(main, /href="\/\?view=3d"/);
		assert.match(main, /mc\.left4craft\.org/);
		assert.match(main, /href="\/join"/);
		assert.match(main, /id="join"/);
		assert.match(main, /id="community"/);
		for (let side = 0; side < 6; side++) {
			const face = `/images/panorama/${side}.jpg`;
			assert.ok(main.includes(`src="${face}"`) && readFileSync(`public${face}`).length, `Missing panorama face ${side}`);
		}
		assert.doesNotMatch(head, /http-equiv="refresh"/i);
	} else if (mode) {
		const photos = Array.from(main.matchAll(/<img\b[^>]*src="(\/images\/games\/[^"]+)"[^>]*>/g));
		assert.ok(new Set(photos.map(([, src]) => src)).size >= 2, `Expected two different screenshots on ${url}`);
		const [lead, src] = photos[0];
		assert.match(lead, /fetchPriority="high"/i, url);
		assert.ok(head.includes(`property="og:image" content="${origin}${src}"`), url);
		assert.ok(head.includes(`name="twitter:image" content="${origin}${src}"`), url);
		for (const [img, src] of photos) {
			assert.ok(readFileSync(`public${src}`).length, `Missing screenshot on ${url}`);
			assert.match(img, /alt="[^"]+"/, url);
		}
		assert.match(html, /mc\.left4craft\.org/, url);
		assert.ok(html.includes(`/${mode.wiki}</code>`), url);
		assert.ok(urls.includes(url), url);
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
