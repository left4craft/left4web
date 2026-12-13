import Lenis from 'lenis';
import { travelTime } from './route.js';

// At most a fraction of one chapter can be waiting ahead of the viewer.
// This bounds the angular speed even with a high-resolution trackpad fling.
const lead = 0.38;
const lerp = 0.034;

export function createLenisWheel({ step, locked, start, input, update }) {
	let active = false;
	let rest = 0;
	let direction = 0;
	let gestureStart = 0;
	let frame = 0;
	let previous = 0;
	let clock = 1;

	const lenis = new Lenis({
		autoRaf: false,
		autoResize: false,
		lerp,
		respectReducedMotion: false,
		smoothWheel: true,
		syncTouch: false,
		virtualScroll(data) {
			const { event, deltaY } = data;
			if (locked() || event.ctrlKey || event.type !== 'wheel' || !deltaY) return false;
			const sign = Math.sign(deltaY);
			const reversing = active && direction !== sign;
			if (!active) {
				start();
				lenis.reset();
				active = true;
			}
			const current = lenis.animatedScroll;
			if (reversing || !rest) gestureStart = current / step();
			// A reversed gesture takes priority over any remaining forward momentum.
			const origin = reversing ? current : lenis.targetScroll;
			// Brake at the chapter we just left if this first reverse impulse
			// would overshoot it. Further input can continue past that point.
			const home = (sign > 0 ? Math.ceil : Math.floor)(current / step()) * step();
			const limit = reversing && home !== current ? Math.abs(home - current) : Infinity;
			const ahead = Math.min(limit, lead * step(), Math.max(0, (origin + deltaY - current) * sign));
			const goal = Math.max(0, Math.min(lenis.limit, current + sign * ahead));
			direction = sign;
			input(goal / step(), direction);
			clearTimeout(rest);
			rest = setTimeout(settle, 190);
			wake();
			data.deltaY = goal - lenis.targetScroll;
			if (!data.deltaY) {
				if (event.cancelable) event.preventDefault();
				return false;
			}
		}
	});
	lenis.raf(clock);

	// Drive Lenis only while moving. Exclude idle time and bound how far the
	// camera can advance across a slow WebGL frame or backgrounded tab.
	function wake() {
		if (!frame) frame = requestAnimationFrame(tick);
	}
	function tick(now) {
		frame = 0;
		clock += previous ? Math.min(36, now - previous) : 1000 / 60;
		lenis.raf(clock);
		previous = lenis.isAnimating ? now : 0;
		if (previous) wake();
	}

	function settle() {
		const p = lenis.targetScroll / step();
		const current = lenis.animatedScroll / step();
		const passed = direction > 0 ? Math.floor(p) : Math.ceil(p);
		const travel = Math.abs(p - passed);
		// A trackpad's trailing deltas can carry the destination beyond a
		// chapter before the camera reaches it. Land there unless the user
		// has already moved on. Leave small, isolated scrubs alone.
		const arriving = (passed - gestureStart) * direction > 0.32 && (current - passed) * direction < 0.1;
		const snap = travel >= 0.32 || arriving;
		const stop = travel >= 0.32 ? passed + direction : arriving ? passed : p;
		const destination = stop * step();
		const velocity = (lenis.targetScroll - lenis.animatedScroll) * lerp * 60;
		// Retiming the same target requires ending Lenis' original lerp.
		// Give small scrubs a short, finite tail without forcing a chapter.
		if (destination === lenis.targetScroll || destination === lenis.animatedScroll) lenis.reset();
		rest = 0;
		const distance = destination - lenis.animatedScroll;
		if (distance) {
			// A committed turn coasts gently into its stop. Short exploratory
			// scrubs still follow the wheel closely and finish promptly.
			const duration = snap ? 0.94 * travelTime(current, stop) : 1.48 * Math.sqrt(Math.abs(distance) / step());
			// Match the slope of Lenis' exponential interpolation at release
			// and arrive at the destination with zero speed (cubic Hermite).
			const slope = Math.min(2, Math.max(0, (velocity * duration) / distance));
			input(stop, direction);
			lenis.scrollTo(destination, {
				duration,
				easing: (t) => t * t * (3 - 2 * t) + slope * t * (1 - t) ** 2
			});
		}
		if (!lenis.isAnimating) finish();
		else wake();
	}

	function finish() {
		active = false;
		update(lenis.scroll / step(), true);
	}

	lenis.on('scroll', () => {
		if (!active || lenis.isScrolling === 'native') return;
		if (lenis.isScrolling) update(lenis.scroll / step(), false);
		else if (!rest) finish();
	});

	function cancel() {
		clearTimeout(rest);
		cancelAnimationFrame(frame);
		previous = frame = 0;
		rest = 0;
		if (!active) return;
		active = false;
		lenis.reset();
	}

	return {
		cancel,
		destroy() {
			cancel();
			lenis.destroy();
		},
		get moving() {
			return active;
		},
		resize: () => lenis.resize()
	};
}
