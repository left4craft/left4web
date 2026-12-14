import { createParallax, verticalSway } from './camera.js';
import { createRenderer } from './renderer.js';
import { clamp, route, smooth } from './route.js';
import { createScroll, listenForSwipes } from './scroll.js';
import { fileFor, indexOfHash, last, stops } from './tour.js';

export function start(root, { signal, fallback, setMode }) {
	const $ = (sel) => root.querySelector(sel);
	const $$ = (sel) => root.querySelectorAll(sel);
	const html = document.documentElement;
	const canvas = $('#scene');
	const environment = $('.environment');
	const railFill = $('#rail-fill');
	const guide = $('#guide');
	const connect = $('#connect');
	const dialogOpen = () => guide.open || connect.open;
	const listen = (target, name, fn) => target.addEventListener(name, fn, { signal });
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const compact = matchMedia('(max-width:800px), (max-aspect-ratio:1/1)');
	const lowMemory = navigator.deviceMemory <= 4;
	const short = matchMedia('(max-height:540px) and (orientation:landscape)');
	const spread = matchMedia('(horizontal-viewport-segments: 2)');
	const portrait = () => compact.matches && !short.matches && !spread.matches;

	let current = -1,
		progress = indexOfHash(location.hash),
		scroll,
		game,
		raf,
		pending = false;
	let previous = 0,
		time = 0,
		scale = 1,
		slow = 0;
	let transition, lastPose;
	const frames = $$('.frame');
	let currentPoster = getComputedStyle(html).getPropertyValue('--poster');
	function poster() {
		const url = fileFor(current, portrait());
		if (currentPoster.includes(url)) return;
		currentPoster = url;
		const image = new Image();
		image.src = url;
		image
			.decode()
			.then(() => {
				if (!game && !signal.aborted && currentPoster === url) html.style.setProperty('--poster', `url("${url}")`);
			})
			.catch(() => {});
	}

	function focusAction(frame) {
		const action = Array.from(frame.querySelectorAll('a,button')).find((el) => el.getClientRects().length);
		action?.focus({ preventScroll: true });
	}
	function activate(i) {
		const s = stops[i];
		const focus = document.activeElement;
		const frameFocus = frames[current]?.contains(focus);
		current = i;
		setMode(s.wiki ? s : undefined);
		html.dataset.tour = s.id;
		if (transition) {
			frames[i].animate(
				[
					{ opacity: 0, translate: '0 20px' },
					{ opacity: 1, translate: '0 0' }
				],
				{ delay: 100, duration: 490, easing: 'cubic-bezier(.22,.7,.33,1)', fill: 'backwards' }
			);
		}
		root.classList.toggle('away', i !== 0);
		root.classList.toggle('end', i === last);
		$('#explore span').textContent = i === last ? 'Back to spawn' : 'Keep exploring';
		for (const button of $$('[data-jump]')) {
			if (Number(button.dataset.jump) === i) button.setAttribute('aria-current', 'step');
			else button.removeAttribute('aria-current');
		}
		if (frameFocus) focusAction(frames[i]);
		if (!game) poster();
		const hash = `#${s.id}`;
		if (location.hash !== hash && (location.hash || i > 0)) {
			const state = history.state;
			const as = location.pathname + location.search + hash;
			history.replaceState(state?.__N ? { ...state, as } : state, '', hash);
		}
		$('#status').textContent = `${s.title}. ${s.copy ?? 'Choose a game or join the server.'}`;
	}

	let painted = -1;
	let wasMoving = false;
	function paint(p) {
		const moving = scroll?.moving;
		if (p === painted && moving === wasMoving) return;
		painted = p;
		wasMoving = moving;
		const i = Math.round(p);
		if (i !== current) activate(i);
		environment.style.setProperty('--shade', smooth(clamp((p - 0.1) / 0.58)));
		const phase = p - i;
		const weight = moving ? smooth(clamp((Math.abs(phase) - 0.25) / 0.25)) : 0;
		frames[i].style.setProperty('--offset', -Math.sign(phase) * weight);
		frames[i].style.opacity = 1 - weight;
		railFill.style.transform = `scaleY(${p / last})`;
	}

	function navigate(i) {
		if (i < 0 || i > last) return;
		const jump = Math.abs(i - progress) > 1.2;
		if (game && jump && lastPose) {
			transition = {
				index: `jump${performance.now()}`,
				previous: lastPose,
				start: performance.now()
			};
		} else transition = null;
		scroll.go(i, { immediate: jump || !game });
	}
	function move(dir, wrap = false) {
		const index = Math.round(scroll.target) + dir;
		navigate(wrap && index > last ? 0 : index);
	}
	function unlock() {
		if (live && !dialogOpen()) scroll.setLocked(false);
		run();
	}
	function dismiss() {
		(connect.open ? connect : guide).close();
		unlock();
	}

	const parallax = createParallax();
	function centerView() {
		parallax.aim(0, 0);
	}
	listen(window, 'pointermove', (event) => {
		if (event.pointerType !== 'mouse' || event.buttons || dialogOpen()) return;
		parallax.aim((2 * event.clientX) / innerWidth - 1, (2 * event.clientY) / innerHeight - 1);
	});
	listen(html, 'pointerleave', centerView);
	listen(window, 'blur', centerView);

	let width, height, size, resizeTimer;
	let viewportWidth, viewportHeight;
	function resize() {
		clearTimeout(resizeTimer);
		viewportWidth = innerWidth;
		viewportHeight = innerHeight;
		if (!game) {
			poster();
			return;
		}
		const cap = lowMemory || compact.matches ? 940000 : 2300000;
		const dpr = Math.min(devicePixelRatio, Math.sqrt(cap / (innerWidth * innerHeight))) * scale;
		const w = Math.max(1, Math.round(innerWidth * dpr));
		const h = Math.max(1, Math.round(innerHeight * dpr));
		if (width !== w || height !== h) {
			width = w;
			height = h;
			size = [w, h];
		}
	}
	function run() {
		if (!raf && !pending && !signal.aborted && game && !document.hidden && !dialogOpen()) raf = requestAnimationFrame(draw);
	}

	function draw(now) {
		raf = 0;
		if (document.hidden || dialogOpen()) return;
		const dt = now - previous;
		const moving = scroll.moving || transition || parallax.moving || painted !== progress;
		if (!moving && dt < 31) {
			run();
			return;
		}
		previous = now;
		time += Math.min(60, dt) / 1000;
		// Idle draws skip refreshes and can be 40 ms apart even on a healthy display.
		slow = dt > (moving ? 38 : 60) ? slow + 1 : Math.max(0, slow - 1);
		if (slow >= 10 && scale > 0.65) {
			scale *= 0.8;
			slow = 0;
			resize();
		}
		paint(progress);
		const { pose, cut } = route(progress, viewportWidth / viewportHeight, portrait());
		parallax.update(dt);
		const drift = verticalSway * Math.sin(time * 0.86);
		pose[1] += drift;
		parallax.apply(pose);
		// The captured side of an interior transition needs the very same
		// offset or the horizon will jump at the start of the dissolve.
		if (cut) {
			cut.previous[1] += drift;
			parallax.apply(cut.previous);
		}
		if (transition) {
			transition.amount = clamp((now - transition.start) / 530);
			if (transition.amount === 1) transition = null;
		}
		pending = true;
		if (!live) stalled = setTimeout(fallback, 30000);
		lastPose = pose;
		try {
			game.show([pose, transition || cut, time], size);
			size = undefined;
		} catch {
			fallback();
		}
	}

	let stalled;
	let reveal;
	let live = false;
	function onPaint() {
		pending = false;
		if (signal.aborted) return;
		if (!live) {
			live = true;
			report(100);
			root.classList.add('live');
			unlock();
			reveal = setTimeout(() => {
				$('#loading').hidden = true;
				$('#explore').hidden = false;
			}, 220);
		}
		run();
	}

	function report(percent) {
		if (signal.aborted) return;
		clearTimeout(stalled);
		if (percent < 100) stalled = setTimeout(fallback, 30000);
		const n = Math.floor(percent);
		$('#load').value = n;
		$('#percent').textContent = `${n}%`;
	}
	async function loadWorld() {
		report(0);
		game = await createRenderer(canvas, { compact: lowMemory || compact.matches, fallback, onPaint, onProgress: (n) => report(6 + 91 * n), signal });
		if (signal.aborted) return;
		// A dialog or background tab can intentionally defer the first draw.
		clearTimeout(stalled);
		resize();
		run();
	}
	listen(canvas, 'webglcontextlost', fallback);
	listen(reduced, 'change', (e) => {
		if (e.matches) fallback();
	});
	listen(document, 'visibilitychange', () => {
		slow = 0;
		run();
	});
	listen(window, 'resize', () => {
		// Wait for the mobile browser toolbar to settle before reallocating GPU buffers.
		if (game && innerWidth === viewportWidth && Math.abs(viewportHeight - innerHeight) < 150) {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(resize, 120);
			return;
		}
		transition = null;
		resize();
		run();
	});
	const full = $('#full');
	full.hidden = !document.fullscreenEnabled;
	listen(full, 'click', async () => {
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else await document.documentElement.requestFullscreen();
		} catch {
			full.hidden = true;
		}
	});
	listen(document, 'fullscreenchange', () => {
		full.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
		full.setAttribute('aria-label', full.title);
		full.setAttribute('aria-pressed', String(!!document.fullscreenElement));
	});

	function openDialog(which) {
		slow = 0;
		centerView();
		if (which === 'connect') $('#back').hidden = !guide.open;
		// Leave the guide under the join dialog. Native modal stacking
		// restores its scroll position and the Play now trigger on Back or Esc.
		scroll.setLocked(true);
		const el = $(`#${which}`);
		el.showModal();
		el.scrollTop = 0;
	}
	$$('dialog').forEach((el) => {
		listen(el, 'close', unlock);
		listen(el, 'click', (e) => {
			if (e.target !== el) return;
			const r = el.getBoundingClientRect();
			if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) el.close();
		});
	});

	listen(root, 'click', (e) => {
		const b = e.target.closest('button,a');
		if (!b) return;
		if (b.matches('.close, #back')) dismiss();
		if (b.dataset.dialog && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
			e.preventDefault();
			openDialog(b.dataset.dialog);
		}
		if (b.matches('.brand')) {
			e.preventDefault();
			navigate(0);
		}
		if (b.dataset.jump != null) {
			dismiss();
			navigate(Number(b.dataset.jump));
		}
		if (b.id === 'explore') move(1, true);
	});
	listen(window, 'keydown', (e) => {
		if (e.ctrlKey || e.altKey || e.metaKey || dialogOpen()) return;
		if (e.key === ' ' && e.target.closest('a,button')) return;
		switch (e.key) {
			case 'Home':
				navigate(0);
				break;
			case 'End':
				navigate(last);
				break;
			case 'ArrowRight':
			case 'ArrowDown':
			case 'PageDown':
			case ' ':
				move(1);
				break;
			case 'ArrowLeft':
			case 'ArrowUp':
			case 'PageUp':
				move(-1);
				break;
			default:
				return;
		}
		e.preventDefault();
	});

	scroll = createScroll({
		count: stops.length,
		initial: progress,
		onInput() {
			transition = null;
		},
		onUpdate(p) {
			progress = p;
			if (!game) paint(p);
			else run();
		}
	});
	scroll.setLocked(true);
	listenForSwipes(
		root,
		(direction) => {
			if (live && !dialogOpen()) move(direction);
		},
		signal
	);
	listen(document.querySelector('.skip-link'), 'click', (e) => {
		e.preventDefault();
		focusAction(frames[current]);
	});
	listen(window, 'hashchange', () => {
		if (location.hash !== '#main') navigate(indexOfHash(location.hash));
	});
	signal.addEventListener(
		'abort',
		() => {
			cancelAnimationFrame(raf);
			clearTimeout(resizeTimer);
			clearTimeout(stalled);
			clearTimeout(reveal);
			scroll.destroy();
			root.classList.remove('live');
			for (const frame of frames) {
				frame.style.removeProperty('opacity');
				frame.style.removeProperty('--offset');
			}
		},
		{ once: true }
	);
	loadWorld().catch(fallback);
}
