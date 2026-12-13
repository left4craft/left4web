// Version the mesh, block atlas and lightmaps together so a cached UV layout
// cannot be paired with a newly packed texture.
export const atlasPath = (file) => `/world/${file}?atlas=4`;

// Opaque quads occupy consecutive lightmap cells in descending order.
export function placeIslands(uv, { cols, rows, last }) {
	for (let i = 0, rank = last; i < uv.length; i += 8, rank--) {
		const x = rank % cols;
		const y = rows - 1 - Math.floor(rank / cols);
		for (let k = i; k < i + 8; k += 2) {
			uv[k] = (x + uv[k]) / cols;
			uv[k + 1] = (y + uv[k + 1]) / rows;
		}
	}
}

// Round at each step of the 16-bit grid conversion before snapping to a block.
function restore(value, step, base, snap) {
	const x = Math.fround(Math.fround(value * step) + base);
	if (!snap) return x;
	const block = Math.round(16 * x) / 16;
	return Math.abs(block - x) < 0.0017 ? block : x;
}

// Most faces need only a table lookup and (for positions) one block
// offset. Keep this loop separate from the cutout grid conversion.
function readPlane(data, c, size, count, palette, codes, deltas) {
	let origin = 0;
	for (let i = 0, j = c; i < count; i++, j += 4 * size) {
		const id = (codes[i] | (codes[i + count] << 8)) * 4;
		if (deltas) origin = ((origin + deltas[i]) << 24) >> 24;
		// Adding a negative zero preserves either sign of a stored zero.
		const x = origin || -0;
		data[j] = x + palette[id];
		data[j + size] = x + palette[id + 1];
		data[j + 2 * size] = x + palette[id + 2];
		data[j + 3 * size] = x + palette[id + 3];
	}
}

// A shape stores all four corners of a quad relative to its origin. Only
// the first attribute of a group moves (positions or cutout lightmap UVs).
// Remaining attributes are exact float32 values shared by all copies.
function readShapes(buffer, offset, count, arrays, { attributes, shapes, grid, scale }) {
	const components = Object.values(attributes).reduce((a, b) => a + b);
	const start = offset;
	offset += components * shapes * 16;
	const codes = new Uint8Array(buffer, offset, count * 2);
	offset += codes.byteLength;
	let column = 0;
	for (const [key, size] of Object.entries(attributes)) {
		const data = new Float32Array(count * 4 * size);
		arrays[key] = data;
		const moving = column === 0;
		for (let c = 0; c < size; c++, column++) {
			// Delta bytes wrap in the original coordinate range. Blocks use
			// signed bytes, UV cells use unsigned bytes, raw grid indices use 16 bits.
			const deltas = moving ? new Uint8Array(buffer, offset, count * (scale ? 1 : 2)) : null;
			if (moving) offset += deltas.byteLength;
			const palette = new Float32Array(buffer, start + column * shapes * 16, shapes * 4);
			if (!moving || !grid) {
				readPlane(data, c, size, count, palette, codes, deltas);
				continue;
			}
			let origin = 0;
			const base = grid.base[c];
			const snap = key === 'position';
			for (let i = 0, j = c; i < count; i++) {
				const row = (codes[i] | (codes[i + count] << 8)) * 4;
				origin = scale ? (origin + deltas[i]) & 255 : (origin + deltas[i] + (deltas[i + count] << 8)) & 65535;
				let anchor = scale === 1 && origin >= 128 ? origin - 256 : origin;
				if (scale) anchor = Math.round((anchor / scale - base) / grid.step);
				for (let k = 0; k < 4; k++, j += size) {
					data[j] = restore(anchor + palette[row + k], grid.step, base, snap);
				}
			}
		}
	}
	return Math.ceil(offset / 4) * 4;
}

// Each quad has four independent vertices and the same diagonal.
export function unpack(buffer) {
	const length = new DataView(buffer).getUint32(0, true);
	const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)));
	if (header.version !== 3) throw Error('Unknown spawn mesh format');
	let offset = 4 + Math.ceil(length / 4) * 4;
	const parts = header.parts.map(({ name, count, atlas, groups }) => {
		const arrays = {};
		for (const group of groups) offset = readShapes(buffer, offset, count, arrays, group);
		if (atlas) placeIslands(arrays.uv1, atlas);
		const Index = count * 4 < 65536 ? Uint16Array : Uint32Array;
		const index = new Index(count * 6);
		for (let i = 0, v = 0; i < index.length; i += 6, v += 4) {
			index[i] = v;
			index[i + 1] = index[i + 3] = v + 1;
			index[i + 2] = index[i + 5] = v + 2;
			index[i + 4] = v + 3;
		}
		return { arrays, index, name };
	});
	if (offset !== buffer.byteLength) throw Error('Unexpected spawn mesh length');
	return { parts, rotation: header.rotation };
}

// Count response bytes as they pass through. A transparent HTTP decoder
// changes their length, so use the completed asset in that case instead.
export async function asset(file, report, signal) {
	const response = await fetch(atlasPath(file), { signal });
	if (!response.ok) throw Error(`${file} unavailable`);
	const size = Number(response.headers.get('content-length'));
	if (!report || !size || response.headers.has('content-encoding') || !response.body) return response;
	const reader = response.body.getReader();
	const chunks = [];
	let received = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		received += value.byteLength;
		report(Math.min(received / size, 1));
	}
	return new Response(new Blob(chunks), { headers: response.headers });
}

export async function loadGeometry(report, signal) {
	return unpack(await inflate('spawn.bin', report, signal));
}

export async function inflate(file, report, signal) {
	const response = await asset(file, report, signal);
	if (typeof DecompressionStream === 'undefined') {
		const { gunzipSync } = await import('three/addons/libs/fflate.module.js');
		const data = gunzipSync(new Uint8Array(await response.arrayBuffer()));
		return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
	}
	const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
	return new Response(stream).arrayBuffer();
}
