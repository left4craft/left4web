import { cameraPose, sight } from './camera.js';
import { joinStep, last } from './tour.js';

export { sight };
export const smooth = (t) => t * t * (3 - 2 * t);
export const clamp = (x) => Math.min(1, Math.max(0, x));

// Time in seconds. Keep the indoor transitions brisk. A complete turn
// around the fountain gets about two seconds, with shorter partial turns.
export function travelTime(from, to) {
	const seconds = Math.max(from, to) <= joinStep ? 2.05 : 1.72;
	return seconds * Math.sqrt(Math.abs(to - from));
}

// Integrate a smooth acceleration ramp at each end and cruise at constant
// speed in between. Even if a wheel gesture spans several chapters, both
// velocity and acceleration meet at zero on the chapter boundaries.
function orbitTime(t) {
	const ramp = 0.18;
	if (t > 0.5) return 1 - orbitTime(1 - t);
	if (t >= ramp) return (t - ramp / 2) / (1 - ramp);
	const u = t / ramp;
	return (ramp * u * u * u * (1 - u / 2)) / (1 - ramp);
}

// Play is the end of the short orbit. Beyond the lodge we move through
// enclosed rooms, using a brief spatial dissolve at solid walls.
const shots = [
	{
		end: [49.7, 31.15, 0.2, 83, -3, 68],
		enter: [46, 31.6, 2.5, 86, 6, 75],
		exit: [35, 31.6, 2.5, -270, 2, 66],
		mobile: [49.7, 31.55, 1.2, 98, -27, 84],
		portraitEntry: -13
	},
	{
		end: [-15.6, 12.87, -70.9, -64, -9, 70],
		enter: [-11.85, 13.45, -65.12, -33, -16, 75],
		exit: [51.4, 31.55, -1.8, 104, 0, 61],
		mobile: [-15.6, 12.87, -70.9, -53, -37, 86],
		portraitEntry: -24,
		portraitExit: -16
	},
	{
		end: [22, 46, -12, -137, -25, 57],
		enter: [8, 76, -5, -114, -74, 62],
		exit: [-18, 11.2, -73.4, -72, -9, 67],
		mobile: [22, 46, -12, -123, -28, 75],
		portraitExit: -23
	}
];
function mix(from, to, t) {
	return from.map((v, i) => v + (to[i] - v) * t);
}
export function route(progress, aspect, portrait) {
	const p = Math.max(0, Math.min(last, progress));
	if (p <= joinStep) {
		const i = Math.floor(p);
		const t = p - i;
		return { pose: cameraPose(i + orbitTime(t), aspect, portrait) };
	}
	const index = Math.min(last - 1, Math.floor(p)) - joinStep;
	const chapter = shots[index];
	const phase = p - joinStep - index;
	const end = (shot) => (portrait ? shot.mobile : shot.end);
	const start = index ? end(shots[index - 1]) : cameraPose(joinStep, aspect, portrait);
	const outgoing = chapter.exit.slice();
	const incoming = chapter.enter.slice();
	// In portrait, leave room for the copy below the lectern and the pool.
	// Carry the framing through both sides of the interior dissolves.
	if (portrait) {
		outgoing[5] += 12;
		outgoing[4] = chapter.portraitExit ?? outgoing[4];
		incoming[4] = chapter.portraitEntry ?? incoming[4];
	}
	// Keep a single orientation across the full turn in either representation.
	outgoing[3] += 360 * Math.round((start[3] - outgoing[3]) / 360);
	const before = smooth(clamp(phase / 0.48));
	const after = smooth(clamp((phase - 0.42) / 0.58));
	if (phase <= 0.38) return { pose: mix(start, outgoing, before) };
	const pose = mix(incoming, end(chapter), after);
	if (phase >= 0.62) return { pose };
	return {
		cut: { amount: (phase - 0.38) / 0.24, index, previous: mix(start, outgoing, smooth(0.38 / 0.48)) },
		pose
	};
}
