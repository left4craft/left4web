import { createLenisWheel } from './lenis-wheel.js';
import { travelTime } from './route.js';

const turnThreshold = 0.32;
const swipePixels = 14;

export function touchStop(start, dy, dx = 0) {
	if (Math.abs(dy) >= swipePixels && Math.abs(dy) > Math.abs(dx)) return Math.round(start) + Math.sign(dy);
}

export function touchPosition(start, position) {
	const chapter = Math.round(start);
	return Math.max(chapter - 1, Math.min(chapter + 1, position));
}

// Lenis handles wheel gestures. Touch and keyboard share
// its chapter spacing and publish the same progress coordinate.
export function createScroll({ count, initial = 0, onUpdate, onInput }) {
	const last = Math.max(0, count - 1);
	const clamp = (value) => Math.min(last, Math.max(0, value));
	const root = document.documentElement;
	const track = document.createElement('div');
	track.setAttribute('aria-hidden', 'true');
	track.style.cssText = 'pointer-events:none;width:1px;overflow-anchor:none';
	document.body.append(track);

	const originalRestoration = history.scrollRestoration;
	const originalOverflow = root.style.overflowY;
	history.scrollRestoration = 'manual';
	let step = 0;
	let width = 0;
	let height = 0;
	let progress = clamp(initial);
	let target = progress;
	let lastY = 0;
	let locked = false;
	let touch;
	let tween = null;
	let coasting = false;
	let frame = 0;
	let previousTime = 0;
	let rest = 0;
	let direction = 0;
	let wheel;

	function write(value) {
		window.scrollTo({ behavior: 'instant', top: value * step });
		// Read the actual value to account for browser pixel rounding at zoom.
		lastY = window.scrollY;
	}

	function measure() {
		const interrupted = wheel?.moving;
		if (interrupted) cancel();
		const previousStep = step;
		const pos = step ? clamp(lastY / step) : target;
		const h = root.clientHeight;
		// Mobile address bars can resize the viewport throughout a single swipe.
		// Only change chapter spacing on substantial layout changes.
		if (width !== root.clientWidth || Math.abs(height - h) > 150 || !step) {
			width = root.clientWidth;
			height = h;
			step = Math.round(Math.max(390, Math.min(760, h * 0.68)));
		}
		track.style.height = `${h + step * last}px`;
		if (step !== previousStep) write(pos);
		wheel?.resize();
		if (interrupted) settle();
	}

	function publish(value) {
		progress = value;
		onUpdate(progress);
	}

	function schedule() {
		if (frame) return;
		previousTime = performance.now();
		frame = requestAnimationFrame(tick);
	}

	function tick(now) {
		frame = 0;
		const dt = Math.max(0, Math.min(40, now - previousTime));
		previousTime = now;
		if (tween) {
			// Use an explicit ease for navigation and update the native position
			// alongside it. A new gesture picks up exactly where the camera is.
			const { from, duration } = tween;
			tween.elapsed += dt;
			const u = Math.min(1, tween.elapsed / duration);
			const t = u * u * (3 - 2 * u);
			if (u >= 1) tween = null;
			const value = tween ? from + (target - from) * t : target;
			write(value);
			publish(value);
		} else {
			// Track a finger closely, then let momentum ease out after release.
			const touching = touch && !touch.released;
			const mix = 1 - Math.exp(-dt / (touching ? 62 : 185));
			const distance = target - progress;
			const rate = (touching ? 1.28 : 0.8) + Math.max(0, Math.abs(distance) - 1) * 0.95;
			const limit = Math.max(0.0001, (dt * rate) / 1000);
			const next = progress + Math.max(-limit, Math.min(limit, distance * mix));
			const value = Math.abs(next - target) < 0.0002 ? target : next;
			// Continue at the current velocity as the gesture finishes. Advance
			// the document only as the camera overtakes the user's scroll.
			if (coasting && (value * step - lastY) * direction >= 0) write(value);
			if (value === target) coasting = false;
			publish(value);
		}
		if (!frame && progress !== target) frame = requestAnimationFrame(tick);
	}

	function stop() {
		wheel?.cancel();
		clearTimeout(rest);
		cancelAnimationFrame(frame);
		touch = null;
		tween = null;
		coasting = false;
		frame = 0;
	}

	function cancel() {
		stop();
		target = progress;
		write(progress);
	}

	function go(index, { immediate = false } = {}) {
		stop();
		target = clamp(index);
		direction = Math.sign(target - progress);
		const distance = Math.abs(target - progress);
		if (immediate || !distance) {
			write(target);
			publish(target);
			return;
		}
		tween = {
			duration: Math.max(500, 1000 * travelTime(progress, target)),
			elapsed: 0,
			from: progress
		};
		schedule();
	}

	function settle() {
		clearTimeout(rest);
		if (locked || tween) return;
		if (touch) {
			if (!touch.released) return;
			if (direction && touch.origin) {
				touch.stop ??= touchStop(touch.start, lastY - touch.start * step, touch.dx);
			}
			if (touch.stop !== undefined) {
				target = clamp(touch.stop);
				schedule();
			}
			// Wait for native inertia to end before syncing the scroll track.
			rest = setTimeout(() => {
				touch = null;
				direction = 0;
				if (Math.abs(target * step - lastY) >= 1) write(target);
			}, 230);
			return;
		}
		if (!direction) return;
		// Let small gestures accumulate. Once the text starts to hand over,
		// finish the pan so the destination stays framed after a pause.
		const phase = target % 1;
		const travel = direction > 0 ? phase : 1 - phase;
		if (travel < turnThreshold || travel >= 1) return;
		rest = setTimeout(() => {
			target = direction > 0 ? Math.ceil(target) : Math.floor(target);
			coasting = true;
			schedule();
		}, 230);
	}

	function nativeScroll() {
		if (wheel?.moving) return;
		const y = Math.max(0, Math.min(step * last, window.scrollY));
		if (locked || Math.abs(y - lastY) < 0.01) return;
		direction = Math.sign(y - lastY);
		lastY = y;
		coasting = false;
		tween = null;
		target = clamp(y / step);
		if (touch) target = touchPosition(touch.start, target);
		onInput?.();
		schedule();
		settle();
	}

	const listeners = new AbortController();
	const listen = (type, fn) => window.addEventListener(type, fn, { passive: true, signal: listeners.signal });
	listen('scroll', nativeScroll);
	listen('resize', measure);
	listen('touchstart', (event) => {
		if (locked) return;
		if (event.touches.length > 1) {
			if (touch) touch.origin = null;
			return;
		}
		clearTimeout(rest);
		if (touch || tween || target !== progress || wheel?.moving) {
			cancel();
			onInput?.();
		}
		direction = 0;
		touch = { origin: event.touches[0], start: progress };
	});
	function release(event) {
		if (!touch || event.touches.length) return;
		touch.released = true;
		// Safari can consume a short swipe without moving the document.
		const end = event.changedTouches?.[0];
		if (event.type === 'touchend' && touch.origin && end) {
			touch.dx = touch.origin.clientX - end.clientX;
			touch.stop = touchStop(touch.start, touch.origin.clientY - end.clientY, touch.dx);
		}
		settle();
	}
	listen('touchend', release);
	listen('touchcancel', release);

	function setLocked(value) {
		if (value === locked) return;
		locked = value;
		if (locked) cancel();
		root.style.overflowY = locked ? 'hidden' : originalOverflow;
		measure();
		if (!locked) settle();
	}

	function destroy() {
		stop();
		wheel?.destroy();
		listeners.abort();
		root.style.overflowY = originalOverflow;
		history.scrollRestoration = originalRestoration;
		track.remove();
	}

	measure();
	wheel = createLenisWheel({
		input(next, dir) {
			direction = dir;
			target = clamp(next);
			onInput?.();
		},
		locked: () => locked,
		start: stop,
		step: () => step,
		update(value, done) {
			// Lenis already interpolated this frame. Do not route its writes
			// through the native gesture controller a second time.
			lastY = window.scrollY;
			if (done) target = clamp(value);
			publish(clamp(value));
		}
	});
	publish(progress);
	return {
		destroy,
		go,
		get moving() {
			return !!tween || !!wheel?.moving || target !== progress;
		},
		setLocked,
		get target() {
			return target;
		}
	};
}
