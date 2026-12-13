import { useEffect, useRef } from 'react';

export function PlayerHead({ player }) {
	return (
		<div className="player-head" aria-hidden="true" style={{ '--skin': `url('/images/heads/${player}/skin.png')` }}>
			<span className="head-front" />
			<span className="head-left" />
			<span className="head-right" />
			<span className="head-back" />
			<span className="head-top" />
			<span className="head-bottom" />
		</div>
	);
}

export function useHeadTracking() {
	const group = useRef(null);
	useEffect(() => {
		const enabled = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
		const heads = Array.from(group.current.querySelectorAll('.player-head'));
		const angle = (value) => `${Math.max(-34, Math.min(34, value * 75))}deg`;
		let visible = false;
		let frame;
		let pointer;

		function update() {
			frame = null;
			if (!enabled.matches) {
				pointer = null;
				for (const head of heads) head.style.removeProperty('--aim');
				return;
			}
			const bounds = heads.map((head) => head.getBoundingClientRect());
			bounds.forEach(({ top, left, width, height }, index) => {
				const yaw = (pointer.clientX - left - width / 2) / window.innerWidth;
				const pitch = (top + height / 2 - pointer.clientY) / window.innerHeight;
				heads[index].style.setProperty('--aim', `rotateX(${angle(pitch)}) rotateY(${angle(yaw)})`);
			});
		}
		function schedule() {
			if (pointer && visible && !frame) frame = requestAnimationFrame(update);
		}
		function track({ clientX, clientY, pointerType }) {
			if (!enabled.matches || pointerType === 'touch') return;
			pointer = { clientX, clientY };
			schedule();
		}

		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			schedule();
		});
		observer.observe(group.current);
		window.addEventListener('pointermove', track);
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		enabled.addEventListener('change', schedule);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			window.removeEventListener('pointermove', track);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			enabled.removeEventListener('change', schedule);
		};
	}, []);
	return group;
}
