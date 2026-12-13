import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3 } from 'three';
import { partition } from '../components/tour/chunks.js';
import { unpack } from '../components/tour/geometry.js';

function hub() {
	const raw = gunzipSync(readFileSync('public/world/spawn.bin'));
	const { parts } = unpack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
	return parts;
}

test('The packed hub has intact quad topology and complete material attributes', () => {
	const parts = hub();
	let triangles = 0;
	for (const { name, arrays, index } of parts) {
		const vertices = arrays.position.length / 3;
		assert.equal(vertices % 4, 0, name);
		assert.equal(index.length, vertices * 1.5, name);
		triangles += index.length / 3;
		assert.equal(arrays.uv.length, vertices * 2, name);
		if (name.startsWith('opaque') || name === 'sulfur' || name === 'cutout') assert.equal(arrays.uv1.length, vertices * 2, name);
		if (name === 'glass' || name.startsWith('water')) assert.equal(arrays.normal.length, vertices * 3, name);
		for (const values of Object.values(arrays)) assert.ok(values.every(Number.isFinite), name);
		for (let i = 0; i < index.length; i++) assert.equal(index[i], Math.floor(i / 6) * 4 + [0, 1, 2, 1, 3, 2][i % 6], name);
	}
	// The book, player heads and sign text are drawn separately.
	assert.equal(triangles, 588436);
});

test('Each face owns a full island with space for bilinear filtering in each shipped lightmap', () => {
	const sheets = {};
	for (const id of ['A', 'B', 'C', 'CUT']) {
		const data = readFileSync(`public/world/${id}.avif`);
		const ispe = data.indexOf('ispe');
		assert.ok(ispe > 0);
		const stride = id === 'CUT' ? 6 : 8;
		const cols = data.readUInt32BE(ispe + 8) / stride;
		const rows = data.readUInt32BE(ispe + 12) / stride;
		assert.ok(Number.isInteger(cols) && Number.isInteger(rows));
		sheets[id] = { cells: new Set(), cols, rows, stride };
	}
	for (const {
		name,
		arrays: { uv1 }
	} of hub()) {
		if (!uv1) continue;
		const id = name === 'cutout' ? 'CUT' : name === 'sulfur' ? 'A' : name.at(-1).toUpperCase();
		const { cols, rows, stride, cells } = sheets[id];
		for (let i = 0; i < uv1.length; i += 8) {
			const x = Math.floor(uv1[i] * cols),
				y = Math.floor(uv1[i + 1] * rows);
			const cell = y * cols + x;
			assert.ok(x >= 0 && x < cols && y >= 0 && y < rows && !cells.has(cell), name);
			cells.add(cell);
			for (let j = i; j < i + 8; j += 2) {
				const u = uv1[j] * cols - x,
					v = uv1[j + 1] * rows - y;
				assert.ok(Math.min(u, v, 1 - u, 1 - v) * stride > 0.5, name);
			}
		}
	}
	for (const { cells, rows, cols } of Object.values(sheets)) assert.ok(cells.size / (rows * cols) > 0.99, 'Stale UV layout or unused islands');
});

test('Culling bounds enclose every triangle in each region of the shared mesh', () => {
	const { arrays, index } = hub().find((part) => part.name === 'opaque_a');
	const geometry = new BufferGeometry();
	const position = new BufferAttribute(arrays.position, 3);
	geometry.setAttribute('position', position);
	geometry.setIndex(new BufferAttribute(index, 1));
	const group = new Group();
	group.add(new Mesh(geometry));
	partition(group);
	assert.ok(group.children.length > 1);
	const vertex = new Vector3();
	let count = 0;
	for (const { geometry: region } of group.children) {
		assert.equal(region.attributes.position, position);
		const sphere = region.boundingSphere;
		let maxDistance = 0;
		for (const i of region.index.array) {
			vertex.fromBufferAttribute(position, i);
			maxDistance = Math.max(maxDistance, sphere.center.distanceToSquared(vertex));
		}
		assert.equal(sphere.radius, Math.sqrt(maxDistance));
		count += region.index.count;
	}
	assert.equal(count, index.length);
});
