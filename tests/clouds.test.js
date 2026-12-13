import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Scene, Vector3 } from 'three';
import mask from '../components/tour/cloud-mask.json' with { type: 'json' };
import { addClouds, cloudBase, cloudGeometry } from '../components/tour/clouds.js';

test('Clouds have one square base per cell and only exposed walls', () => {
	const cells = mask.join('').split('#').length - 1;
	const geometry = cloudGeometry();
	const { position, centerX } = geometry.attributes;
	let top = 0,
		bottom = 0,
		walls = 0;
	const faces = new Set();
	for (let i = 0; i < position.count; i += 4) {
		const corners = Array.from({ length: 4 }, (_, j) => new Vector3().fromBufferAttribute(position, i + j));
		const [a, b, c, d] = corners;
		const normal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(d, a));
		if (normal.y === 144) top++;
		else if (normal.y === -144) bottom++;
		else {
			assert.equal(normal.length(), 48);
			walls++;
		}
		const center = a.clone().lerp(c, 0.5).toArray().join(',');
		assert.ok(!faces.has(center), `Duplicate face ${center}`);
		faces.add(center);
		for (let j = 0; j < 4; j++) {
			assert.ok([cloudBase, cloudBase + 4].includes(corners[j].y));
			// The shader wraps whole cells. Different anchors within one face
			// would create a spurious stripe right across the sky.
			assert.equal(centerX.getX(i + j), centerX.getX(i));
		}
	}
	assert.equal(bottom, cells);
	assert.equal(top, 0);
	assert.ok(walls > 0);
});

test('Wind reuses a single mesh and wraps outside the visible sky', () => {
	const scene = new Scene();
	const ticks = [];
	addClouds(scene, ticks, new Vector3(), '');
	assert.equal(scene.children.length, 1);
	const mesh = scene.children[0];
	const geometry = mesh.geometry;
	const { wind } = mesh.material.uniforms;
	const width = Number(mesh.material.defines.SPAN);
	ticks[0](1);
	const speed = wind.value;
	assert.ok(speed > 0);
	ticks[0](1 + width / speed);
	assert.ok(Math.abs(wind.value - speed) < 1e-6);
	assert.equal(mesh.geometry, geometry);
});
