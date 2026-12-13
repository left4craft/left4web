import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { reflectionEye, sunDirection } from '../components/tour/atmosphere.js';
import { createParallax, verticalSway } from '../components/tour/camera.js';
import { route } from '../components/tour/route.js';
import { last } from '../components/tour/tour.js';

// The packed mesh omits faces outside these camera bounds.
const bounds = JSON.parse(readFileSync(new URL('./visibility.json', import.meta.url)));

function inside([x, y, z], [min, max], sway = 0) {
	return x >= min[0] && x <= max[0] && y - sway >= min[1] && y + sway <= max[1] && z >= min[2] && z <= max[2];
}

function checkPose(pose, sway, offsets) {
	if (inside(pose, bounds.above, sway)) return;
	assert.ok(inside(pose, bounds.cave, sway), `Outside the exported world at ${pose}`);
	const [min, max] = bounds.caveYaw;
	for (const [horizontal, vertical] of offsets) {
		const yaw = pose[3] + horizontal;
		const pitch = pose[4] + vertical;
		assert.ok(yaw >= min && yaw <= max, `Cave yaw outside the export at ${pose}`);
		assert.ok(pitch > -90 && pitch <= 0, `Cave must face down at ${pose}`);
	}
}

test('Both layers of the guided camera stay inside the mesh visibility bounds', () => {
	// Evaluate the four settled mouse extremes and both limits of the vertical sway.
	const offsets = [];
	for (const x of [-1, 1]) {
		for (const y of [-1, 1]) {
			const parallax = createParallax();
			parallax.aim(x, y);
			for (let i = 0; i < 120; i++) parallax.update(50);
			const pose = [0, 0, 0, 0, 0, 70];
			parallax.apply(pose);
			offsets.push(pose.slice(3, 5));
		}
	}
	for (const aspect of [0.32, 0.44, 0.46, 0.75, 1, 1.15, 1.3, 1.6, 1.78, 2.3, 2.4, 3.6]) {
		for (const portrait of [false, true]) {
			for (let i = 0; i <= last * 200; i++) {
				const { pose, cut } = route(i / 200, aspect, portrait);
				checkPose(pose, verticalSway, offsets);
				if (cut) checkPose(cut.previous, verticalSway, offsets);
			}
		}
	}
});

test('The sun, reflection probe and closeup cameras retain their geometry', () => {
	assert.deepEqual(sunDirection, bounds.sun);
	assert.ok(inside(reflectionEye, bounds.above));
	for (const eye of [
		[14.5, 31.65, 2.5],
		[24, 31.65, 2.5],
		[0.25, 32.7, -3.5],
		[53.1, 30.4, 2.5],
		[54, 29.7, 1.05],
		[53.1, 29.7, 1.75],
		[54.47, 30.7, 2.5],
		[53.8, 29.2, 3.9],
		[55.7, 29.7, 3.5]
	])
		assert.ok(inside(eye, bounds.above), `Missing closeup at ${eye}`);
	for (const pose of [
		[-15.6, 12.87, -70.9, -64, -43],
		[-11.85, 13.45, -65.12, -33, -62],
		[-18, 11.2, -73.4, -72, -61]
	])
		checkPose(pose, 0, [[0, 0]]);
});
