export const verticalSway = 0.052;

// Positions use the baked world coordinates. Angles are degrees clockwise
// from north and above the horizon. Keep headings unwrapped through -270°
// so the three 90° pans all follow the same direction around the pavilion.
const shots = [
	// x, y, z, desktop heading, pitch, vertical FOV
	[22.7, 31.25, 2.5, -90, 13, 71],
	[0.25, 35.4, -3.5, -21.5, 23, 73],
	[-4.9, 32.7, 2.5, -110, 25.4, 72],
	[0.5, 35.1, 8, -193, 24.8, 66],
	[6.3, 40.7, 2.5, -285, 15.8, 75]
];
// A portrait view centers each build above the caption. Keep the minimum
// horizontal angle large enough to include the ends of its block lettering.
const portraits = [
	// heading, pitch, smallest vertical FOV, tangent of half horizontal FOV
	[-90, 10, 79, 0],
	[0, 12, 83, 0.635],
	[-90, 15, 81, 0.515],
	[-180, 12, 83, 0.64],
	[-270, 6, 86, 0.813]
];
const rad = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
function shot(i, aspect, portrait) {
	const [x, y, z, yaw, pitch, fov] = shots[i];
	if (portrait) {
		const [heading, vertical, minimum, width] = portraits[i];
		const angle = Math.min(126, Math.max(minimum, (2 * Math.atan(width / aspect)) / rad));
		const framing = Math.max(0, Math.min(1, (105 - angle) / 25));
		return [i === 0 ? 25 : x, y, z, heading, mix(vertical, i === 0 ? 10 : pitch - 3, framing), angle];
	}
	if (!i) return shots[i].slice();
	const cardinal = -90 * (i - 1);
	// Narrow laptops and landscape tablets need more room at the right edge.
	const offset = Math.min(1.16, aspect / 1.78);
	const heading = mix(cardinal, yaw, offset);
	const a = (2 * Math.atan((i === 4 ? 0.98 : 0.77) / aspect)) / rad;
	return [x, y, z, heading, pitch, Math.max(fov, a)];
}

function bezier(a, b, c, d, t) {
	const u = 1 - t;
	return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

export function cameraPose(progress, aspect = 16 / 9, portrait = false) {
	const u = Math.max(0, Math.min(4, progress));
	const index = Math.min(3, Math.floor(u));
	const t = u - index;
	const a = shot(index, aspect, portrait);
	const b = shot(index + 1, aspect, portrait);
	const p = a.map((v, k) => mix(v, b[k], t));
	if (!index) {
		// Skim over the right fountain on a shallow curve into the north view.
		p[0] = bezier(a[0], 14.5, 8.5, b[0], t);
		p[1] = bezier(a[1], 31.6, 38.2, b[1], t);
		p[2] = bezier(a[2], 2.1, -8.8, b[2], t);
		p[3] = bezier(a[3], a[3] + 10, b[3], b[3], t);
		p[4] = bezier(a[4], 8, b[4] - 2, b[4], t);
	} else {
		// The direct chord would cut through a stone column. Bow the route
		// around each corner, then settle close to the fountain on each axis.
		const r0 = Math.hypot(a[0] - 0.5, a[2] - 2.5);
		const r1 = Math.hypot(b[0] - 0.5, b[2] - 2.5);
		const arch = Math.sin(Math.PI * t) ** 2;
		const r = mix(r0, r1, t) + arch * (index === 3 ? 2.55 : 1.63);
		const start = index === 1 ? Math.atan2(a[0] - 0.5, 2.5 - a[2]) : (-(index - 1) * Math.PI) / 2;
		const turn = mix(start, (-index * Math.PI) / 2, t);
		p[0] = 0.5 + r * Math.sin(turn);
		p[2] = 2.5 - r * Math.cos(turn);
		p[1] += arch * 1.35;
		p[4] -= arch * 4;
		p[5] += arch * 1.7;
	}
	return p;
}

export function sight([x, y, z, heading, pitch, fov]) {
	const a = heading * rad,
		b = pitch * rad;
	return [[x, y, z], [x + Math.sin(a) * Math.cos(b), y + Math.sin(b), z - Math.cos(a) * Math.cos(b)], fov];
}

// Critically damped angular response keeps the camera within the framing
// of its shot. The exact spring solution is independent of display refresh.
export function createParallax() {
	const yaw = { position: 0, target: 0, velocity: 0 };
	const pitch = { ...yaw };
	const rate = 7.5;
	function update(axis, dt, decay) {
		const offset = axis.position - axis.target;
		const k = axis.velocity + offset * rate;
		axis.position = axis.target + (offset + k * dt) * decay;
		axis.velocity = (axis.velocity - k * rate * dt) * decay;
	}
	return {
		aim(x, y) {
			yaw.target = Math.max(-1, Math.min(1, x)) * 1.55;
			pitch.target = Math.max(-1, Math.min(1, y)) * -1.1;
		},
		apply(pose) {
			pose[3] += yaw.position;
			pose[4] += pitch.position;
		},
		get moving() {
			return Math.abs(yaw.position - yaw.target) + Math.abs(pitch.position - pitch.target) > 0.01;
		},
		update(elapsed) {
			const dt = Math.min(0.06, elapsed / 1000);
			const decay = Math.exp(-rate * dt);
			update(yaw, dt, decay);
			update(pitch, dt, decay);
		}
	};
}
