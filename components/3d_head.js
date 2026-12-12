import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';

// A skin already contains all the faces and their overlays. One texture
// per player is enough, even for the older 64x32 skin format.
export function PlayerHead({ player }) {
	return (
		<div className="player-head" aria-hidden="true" style={{ '--skin': `url('/images/heads/${player}/skin.png')` }}>
			<span className="head-front" />
			<span className="head-left" />
			<span className="head-right" />
			<span className="head-top" />
			<span className="head-bottom" />
		</div>
	);
}

PlayerHead.propTypes = { player: PropTypes.string };

export function useHeadTracking() {
	const group = useRef(null);
	useEffect(() => {
		const enabled = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
		const heads = Array.from(group.current.querySelectorAll('.player-head'));
		const visible = new Set();
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) visible.add(entry.target);
				else visible.delete(entry.target);
			}
			if (pointer && visible.size && enabled.matches && !frame) frame = requestAnimationFrame(update);
		});
		for (const head of heads) observer.observe(head);
		let frame;
		let pointer;
		function update() {
			frame = null;
			const active = [...visible];
			const bounds = active.map((head) => head.getBoundingClientRect());
			bounds.forEach(({ top, bottom, left, width, height }, index) => {
				if (bottom < 0 || top > window.innerHeight) return;
				const yaw = (pointer.clientX - left - width / 2) / window.innerWidth;
				const pitch = (top + height / 2 - pointer.clientY) / window.innerHeight;
				const angle = (value) => Math.max(-34, Math.min(34, value * 75));
				active[index].style.setProperty('--aim', `rotateX(${angle(pitch)}deg) rotateY(${angle(yaw)}deg)`);
			});
		}
		function track(event) {
			if (!enabled.matches) return;
			if (event.type === 'pointermove') pointer = { clientX: event.clientX, clientY: event.clientY };
			if (pointer && visible.size && !frame) frame = requestAnimationFrame(update);
		}
		window.addEventListener('pointermove', track);
		window.addEventListener('scroll', track, { passive: true });
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			window.removeEventListener('pointermove', track);
			window.removeEventListener('scroll', track);
		};
	}, []);
	return group;
}
