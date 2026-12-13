import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const AnimatedCampfire = dynamic(() => import('./campfire_scene'), { ssr: false });

export function Campfire() {
	const container = useRef(null);
	const [animate, setAnimate] = useState(false);

	useEffect(() => {
		if (!window.IntersectionObserver) return;
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				setAnimate(true);
			},
			{ rootMargin: '180px' }
		);

		function update() {
			if (motion.matches) {
				observer.disconnect();
				setAnimate(false);
			} else {
				observer.observe(container.current);
			}
		}
		update();
		motion.addEventListener('change', update);
		return () => {
			observer.disconnect();
			motion.removeEventListener('change', update);
		};
	}, []);

	return (
		<div className="campfire" ref={container} aria-hidden="true">
			{animate && <AnimatedCampfire />}
		</div>
	);
}
