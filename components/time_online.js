import Link from 'next/link';
import { useEffect, useState } from 'react';

const founded = 1385532000000;

export function OnlineTime() {
	const [elapsed, setElapsed] = useState(null);
	useEffect(() => {
		const tick = () => setElapsed(Math.floor((Date.now() - founded) / 1000));
		tick();
		const timer = setInterval(tick, 1000);
		return () => clearInterval(timer);
	}, []);
	return (
		<section className="text-center py-16 text-white">
			<h2 className="font-bold text-2xl">Prefer a one-time purchase?</h2>
			<p className="mt-3 mb-6 text-gray-300">Buy lifetime ranks, cosmetic keys and coins without a subscription.</p>
			<Link href="/shop/products" className="craft-button mx-auto bg-primary hover:bg-secondary">
				View products
			</Link>
			<p className="mt-12 text-gray-300 text-sm">Thanks to your support, Left4Craft has been online since November 2013.</p>
			<div role="timer" className="mt-2 text-lg font-bold tabular-nums min-h-7">
				{elapsed !== null &&
					`${Math.floor(elapsed / 86400)} days · ${Math.floor(elapsed / 3600) % 24}h ${Math.floor(elapsed / 60) % 60}m ${elapsed % 60}s`}
			</div>
		</section>
	);
}
