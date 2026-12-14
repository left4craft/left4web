import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { createParallax } from '../components/tour/camera.js';
import { selectView } from '../components/tour/entry.js';
import { route, sight, travelTime } from '../components/tour/route.js';
import { listenForSwipes } from '../components/tour/scroll.js';
import { fileFor, indexOfHash, joinStep, last, modes, stops } from '../components/tour/tour.js';

test('A blocked WebGL context stays on Classic before the first paint, even with an explicit 3D link', () => {
	for (const getContext of [
		() => null,
		() => {
			throw new Error('WebGL blocked');
		}
	]) {
		const dataset = {};
		runInNewContext(selectView, {
			CSS: { supports: () => true },
			document: { addEventListener() {}, createElement: () => ({ getContext }), documentElement: { dataset } },
			location: { search: '?view=3d' },
			URLSearchParams,
			window: { HTMLDialogElement: true, WebGL2RenderingContext: true }
		});
		assert.deepEqual(dataset, {});
	}
});

test('A vertical swipe moves one chapter on release, independent of distance or native scrolling', () => {
	const surface = new EventTarget();
	const controller = new AbortController();
	const moves = [];
	surface.closest = () => null;
	listenForSwipes(surface, (direction) => moves.push(direction), controller.signal);

	function send(type, points) {
		const event = new Event(type, { cancelable: true });
		const touches = points.map(([clientX, clientY]) => ({ clientX, clientY }));
		event.touches = type === 'touchend' ? [] : touches;
		event.changedTouches = touches;
		surface.dispatchEvent(event);
		return event.defaultPrevented;
	}
	const start = () => send('touchstart', [[100, 500]]);
	start();
	send('touchmove', [[100, 100]]);
	send('touchmove', [[100, 20]]);
	assert.deepEqual(moves, []);
	assert.ok(send('touchend', [[100, 20]]));
	start();
	assert.ok(send('touchend', [[101, 484]]));
	start();
	assert.ok(send('touchend', [[98, 800]]));
	assert.deepEqual(moves, [1, 1, -1]);

	for (const end of [
		[100, 500],
		[100, 506],
		[150, 475]
	]) {
		start();
		assert.equal(send('touchend', [end]), false);
	}
	start();
	send('touchcancel', []);
	send('touchend', [[100, 50]]);
	start();
	send('touchstart', [
		[100, 500],
		[140, 550]
	]);
	send('touchend', [[100, 50]]);
	surface.closest = () => ({});
	start();
	send('touchend', [[100, 50]]);
	controller.abort();
	assert.deepEqual(moves, [1, 1, -1]);
});

test('The three playable modes lead to the join prompt before the optional tour', () => {
	assert.deepEqual(
		modes.map((s) => s.wiki),
		['survival', 'partygames', 'creative']
	);
	assert.deepEqual(stops.slice(1, joinStep), modes);
	assert.equal(stops[joinStep].id, 'play');
	assert.deepEqual(
		stops.slice(joinStep + 1).map((s) => s.id),
		['community', 'plugins', 'sky']
	);
	for (const [i, stop] of stops.entries()) assert.equal(indexOfHash(`#${stop.id}`), i);
	for (const [old, id] of Object.entries({
		information: 'play',
		mines: 'plugins',
		parkour: 'party',
		partygames: 'party',
		team: 'community'
	}))
		assert.equal(stops[indexOfHash(`#${old}`)].id, id);
	assert.equal(indexOfHash('#mystery'), 0);
});

test('The initial loop stays around the fountain with a quarter turn for each view', () => {
	for (const aspect of [0.44, 0.75, 1, 1.15, 1.78, 2.3]) {
		const pose = (p) => route(p, aspect, aspect <= 1).pose;
		for (let i = 1; i <= joinStep; i++) {
			const yaw = pose(i)[3];
			assert.ok(Math.abs(yaw + 90 * (i - 1)) < 26);
			if (i > 1) assert.ok(Math.abs(yaw - pose(i - 1)[3] + 90) < 16);
		}
		for (let n = 100; n <= 100 * joinStep; n++) {
			const [x, , z] = pose(n / 100);
			assert.ok(Math.hypot(x - 0.5, z - 2.5) < 9);
		}
	}
});

test('Forward and reverse movement agree and only enclosed scene changes use dissolves', () => {
	for (const aspect of [0.46, 1, 1.3, 1.78, 2.4]) {
		const sample = (p) => route(p, aspect, aspect <= 1);
		let prev;
		const transitions = new Set();
		for (let n = 0; n <= last * 200; n++) {
			const t = n / 200;
			const { pose, cut } = sample(t);
			const [eye, target, fov] = sight(pose);
			assert.ok([...eye, ...target, fov].every(Number.isFinite));
			assert.ok(fov > 40 && fov < 135);
			const reverse = sample(last - (last * 200 - n) / 200);
			assert.ok(pose.every((x, j) => Math.abs(x - reverse.pose[j]) < 1e-6) || Math.abs((t % 1) - 0.38) < 1e-6);
			if (cut) {
				assert.ok(t > joinStep && !Number.isInteger(t));
				assert.ok(cut.amount >= 0 && cut.amount <= 1);
				assert.ok(cut.previous.every(Number.isFinite));
				transitions.add(cut.index);
			}
			if (prev && !(cut && !prev.cut)) {
				const delta = pose.map((x, j) => Math.abs(x - prev.pose[j]));
				assert.ok(Math.hypot(...delta.slice(0, 3)) < 0.6, `abrupt position at ${t}`);
				assert.ok(Math.max(...delta.slice(3)) < 1.9, `abrupt turn at ${t}`);
			}
			prev = { cut, pose };
		}
		assert.deepEqual([...transitions], [0, 1, 2]);
	}
});

test('All fallback views and full-color lightmaps ship with the site', () => {
	for (const i of stops.keys())
		for (const portrait of [false, true]) {
			const data = readFileSync(`public${fileFor(i, portrait)}`);
			assert.equal(data.toString('ascii', 8, 12), 'WEBP');
		}
	for (const name of ['A', 'B', 'C', 'CUT']) {
		const data = readFileSync(`public/world/${name}.avif`);
		assert.equal(data.toString('ascii', 8, 12), 'avif');
	}
});

test('Each hub turn glides into and out of a stationary pose without overshooting', () => {
	for (const aspect of [0.46, 1.6, 2.4]) {
		const camera = (p) => route(p, aspect, aspect <= 1).pose;
		for (let i = 0; i < joinStep; i++) {
			const start = camera(i),
				end = camera(i + 1);
			assert.ok(travelTime(i, i + 1) >= 2 && travelTime(i, i + 1) < 2.4);
			assert.equal(travelTime(i + 1, i), travelTime(i, i + 1));
			for (const [endpoint, nearby] of [
				[start, camera(i + 0.001)],
				[end, camera(i + 1 - 0.001)]
			]) {
				endpoint.forEach((v, j) => {
					assert.ok(Math.abs(v - nearby[j]) < 0.00001);
				});
			}
			let prev = start[3];
			const direction = Math.sign(end[3] - prev);
			for (let k = 1; k <= 100; k++) {
				const yaw = camera(i + k / 100)[3];
				assert.ok((yaw - prev) * direction >= -1e-7);
				if (i) assert.ok(Math.abs(yaw - prev) < 1.25, `angular speed spike in chapter ${i}`);
				prev = yaw;
			}
		}
	}
});

test('Mouse parallax stays bounded, has the same response at 30 and 120 Hz, and eases back to center', () => {
	function sample(hz) {
		const parallax = createParallax();
		const pose = () => {
			const v = [0, 0, 0, 0, 0, 70];
			parallax.apply(v);
			return v;
		};
		assert.equal(parallax.moving, false);
		parallax.aim(1.5, -1);
		assert.ok(parallax.moving);
		let horizontal = 0,
			midpoint;
		for (let k = 1; k <= hz * 2; k++) {
			parallax.update(1000 / hz);
			const [x, y, z, yaw, pitch, fov] = pose();
			assert.deepEqual([x, y, z, fov], [0, 0, 0, 70]);
			assert.ok(yaw >= horizontal && yaw <= 1.55);
			assert.ok(pitch > 0 && pitch <= 1.1);
			horizontal = yaw;
			if (k === hz / 2) midpoint = yaw;
		}
		assert.ok(horizontal > 1.54);
		assert.equal(parallax.moving, false);
		parallax.aim(0, 0);
		for (let k = 0; k < 2 * hz; k++) parallax.update(1000 / hz);
		assert.ok(Math.abs(pose()[3]) + Math.abs(pose()[4]) < 0.001);
		return midpoint;
	}
	assert.ok(Math.abs(sample(30) - sample(120)) < 1e-6);
});
