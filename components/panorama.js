import Image from 'next/image';
import { useEffect, useRef } from 'react';

// Keep vertical tracking on browsers without scroll timelines. Elastic scrolling
// can report a scrollY beyond either end of the document.
function trackTilt(element) {
	if (CSS.supports('(animation-timeline: scroll(root)) and (animation-range-end: 100cqh)')) return;
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	function tilt() {
		const root = document.documentElement;
		const y = Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
		const progress = motion.matches ? 0 : Math.min(1, y / element.clientHeight);
		element.style.setProperty('--panorama-pitch', `${-25 + 40 * progress}deg`);
	}
	tilt();
	window.addEventListener('scroll', tilt, { passive: true });
	window.addEventListener('resize', tilt);
	motion.addEventListener('change', tilt);
	return () => {
		window.removeEventListener('scroll', tilt);
		window.removeEventListener('resize', tilt);
		motion.removeEventListener('change', tilt);
	};
}

export function Panorama() {
	const camera = useRef(null);
	useEffect(() => {
		const element = camera.current;
		let stopTracking;
		const observer = new IntersectionObserver((entries) => {
			const visible = entries.at(-1).isIntersecting;
			element.toggleAttribute('data-paused', !visible);
			stopTracking?.();
			stopTracking = visible ? trackTilt(element) : undefined;
		});
		observer.observe(element);
		return () => {
			observer.disconnect();
			stopTracking?.();
		};
	}, []);

	return (
		<div className="panorama" aria-hidden="true" ref={camera}>
			<div className="panorama-camera">
				{[3, 5, 0, 2, 1, 4].map((side) => (
					<picture key={side}>
						<source type="image/avif" media="(scripting: enabled)" srcSet={`/images/panorama/${side}.avif`} suppressHydrationWarning />
						<Image
							draggable={false}
							src={`/images/panorama/${side}.jpg`}
							width={1000}
							height={1000}
							className={`face-${side}`}
							alt=""
							loading="lazy"
							fetchPriority={side === 3 || side === 5 ? 'high' : 'low'}
							suppressHydrationWarning
						/>
					</picture>
				))}
			</div>
		</div>
	);
}
