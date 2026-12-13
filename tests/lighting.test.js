import assert from 'node:assert/strict';
import { test } from 'node:test';
import { asset } from '../components/tour/geometry.js';

test('Download progress follows actual byte counts without changing the response body', async (t) => {
	const stream = new ReadableStream({
		start(controller) {
			controller.enqueue(Uint8Array.of(2));
			controller.enqueue(Uint8Array.of(3, 5));
			controller.enqueue(Uint8Array.of(7));
			controller.close();
		}
	});
	t.mock.method(
		globalThis,
		'fetch',
		async () =>
			new Response(stream, {
				headers: { 'Content-Length': 4, 'Content-Type': 'image/avif' }
			})
	);
	const progress = [];
	const response = await asset('A.avif', (p) => progress.push(p));
	const blob = await response.blob();
	assert.deepEqual(progress, [0.25, 0.75, 1]);
	assert.equal(blob.type, 'image/avif');
	assert.deepEqual(new Uint8Array(await blob.arrayBuffer()), Uint8Array.of(2, 3, 5, 7));
});

test('Unknown and HTTP-encoded lengths rely on asset completion instead of mismatched counts', async (t) => {
	const progress = [];
	const headers = [{}, { 'Content-Encoding': 'br', 'Content-Length': 1 }];
	t.mock.method(globalThis, 'fetch', async () => new Response('decoded contents', { headers: headers.pop() }));
	for (let i = 0; i < 2; i++) {
		const response = await asset('spawn.bin', (p) => progress.push(p));
		assert.equal(await response.text(), 'decoded contents');
	}
	assert.deepEqual(progress, []);
});

test('A missing lightmap rejects the preload so the caller can show the classic page', async (t) => {
	t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }));
	await assert.rejects(asset('B.avif'), /B\.avif unavailable/);
});
