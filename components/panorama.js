import Image from 'next/image';
import { useEffect, useRef } from 'react';

// The original cubemap, viewed from inside. The horizontal rotation runs
// on the compositor. Scrolling changes only the camera's vertical angle.
export function Panorama() {
	const camera = useRef(null);
	useEffect(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		function tilt() {
			const range = document.documentElement.scrollHeight - window.innerHeight;
			const fraction = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
			camera.current.style.setProperty('--pitch', motion.matches ? '-25deg' : `${-25 + 40 * fraction}deg`);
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
	}, []);

	return (
		<div className="panorama" aria-hidden="true" ref={camera}>
			{[3, 5, 0, 2, 1, 4].map((side) => (
				<div className="panorama-side" key={side}>
					<div className="camera">
						<div className="skybox">
							<Image
								src={`/images/panorama/${side}.webp`}
								width={1000}
								height={1000}
								className={`face-${side}`}
								alt=""
								loading="eager"
								fetchPriority={side === 3 || side === 5 ? 'high' : 'low'}
							/>
						</div>
					</div>
				</div>
			))}
		</div>
	);
}
