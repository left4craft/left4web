import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { decodeTiles, tileCount } from '../components/tour/tiles.js';

function atlas() {
	const raw = gunzipSync(readFileSync('public/world/blocks.bin'));
	return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
}

test('The block atlas reproduces all source RGBA bytes including transparent RGB', () => {
	const rgba = decodeTiles(atlas());
	assert.equal(rgba.length, 1024 * 1024 * 4);
	// SHA-256 of blocks.png decoded to raw, unpremultiplied RGBA.
	assert.equal(createHash('sha256').update(rgba).digest('hex'), '8adf3fffe4beac9446a257ece31c56af05ca6fd5b20c688d7e97ae21f1bfa82a');
});

test('The block decoder rejects truncation and out-of-range palette indices', () => {
	const buffer = atlas();
	assert.throws(() => decodeTiles(buffer.slice(1)), /atlas length/);
	const bytes = new Uint8Array(buffer);
	const start = bytes.length - 1024 * 1024;
	bytes[start - tileCount] = 0;
	bytes[start] = 1;
	assert.throws(() => decodeTiles(buffer), /palette index/);
});
