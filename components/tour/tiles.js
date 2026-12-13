import * as T from 'three';
import { inflate } from './geometry.js';

// The block sprites are 16 pixels square with a one-pixel border on
// each side. Include the padding and the partial tiles at the edges.
export const size = 1024;
const stride = 18;
export const tileCount = Math.ceil(size / stride) ** 2;

export function* tiles() {
	for (let y = 0; y < size; y += stride) for (let x = 0; x < size; x += stride) yield [x, y, Math.min(size, x + stride), Math.min(size, y + stride)];
}

// blocks.bin stores contiguous RGBA palettes, one palette length minus
// one per tile, then a byte per texel in tile order. Copy whole pixels
// so even the RGB of transparent texels is available for mipmap generation.
export function decodeTiles(buffer) {
	const pixels = size * size;
	const bytes = buffer.byteLength - pixels - tileCount;
	if (bytes <= 0 || bytes % 4) throw Error('Invalid block atlas length');
	const colors = new Uint32Array(buffer, 0, bytes / 4);
	const lengths = new Uint8Array(buffer, bytes, tileCount);
	const codes = new Uint8Array(buffer, bytes + tileCount);
	const rgba = new Uint32Array(pixels);
	let base = 0,
		tile = 0,
		index = 0;
	for (const [x, y, right, bottom] of tiles()) {
		const count = lengths[tile++] + 1;
		for (let row = y; row < bottom; row++) {
			for (let col = x; col < right; col++) {
				const code = codes[index++];
				if (code >= count) throw Error('Invalid block palette index');
				rgba[row * size + col] = colors[base + code];
			}
		}
		base += count;
	}
	if (base !== colors.length) throw Error('Invalid block palette length');
	return new Uint8Array(rgba.buffer);
}

export async function loadBlocks(report, signal) {
	const pixels = decodeTiles(await inflate('blocks.bin', report, signal));
	const texture = new T.DataTexture(pixels, size, size);
	texture.colorSpace = T.SRGBColorSpace;
	texture.wrapS = texture.wrapT = T.RepeatWrapping;
	texture.minFilter = T.LinearMipmapLinearFilter;
	texture.magFilter = T.LinearFilter;
	texture.generateMipmaps = true;
	texture.needsUpdate = true;
	return texture;
}
