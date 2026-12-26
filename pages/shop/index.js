import { Button, Checkbox, PageHero, Panel, SegmentedControl, TextField } from '@left4craft/ui';
import { ranks } from '@left4craft/ui/scenes/ranks';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { OnlineTime } from '../../components/time_online';
import { offers, price } from '../../utils/offers';

const plans = ['monthly', 'forever'].map((plan) => ({ label: `${offers[plan].label}, ${price(plan)}`, value: plan }));

async function call(url, options) {
	try {
		const response = await fetch(url, options);
		return await response.json();
	} catch {
		return { error: 'Could not reach the shop. Try again.' };
	}
}

function Checkout() {
	const [plan, setPlan] = useState('monthly');
	const [player, setPlayer] = useState(null);
	const [error, setError] = useState('');
	const [pending, setPending] = useState(false);
	const name = useRef('');
	const timer = useRef(null);

	useEffect(() => {
		// The browser can bring this page back from Stripe as it was left.
		const ready = () => setPending(false);
		window.addEventListener('pageshow', ready);
		return () => window.removeEventListener('pageshow', ready);
	}, []);

	async function lookup() {
		const wanted = name.current;
		const result = await call(`/api/minecraft/getuuid/${encodeURIComponent(wanted)}`);
		// The name may have changed while Mojang answered.
		if (wanted !== name.current) return null;
		setError(result.error ?? '');
		setPlayer(result.error ? null : result);
		return result.error ? null : result;
	}

	function changeName(event) {
		name.current = event.target.value.trim();
		setPlayer(null);
		setError('');
		clearTimeout(timer.current);
		if (name.current) timer.current = setTimeout(lookup, 500);
	}

	function changePlan(value) {
		setPlan(value);
		setError('');
	}

	async function submit(event) {
		event.preventDefault();
		if (pending) return;
		clearTimeout(timer.current);
		const form = new FormData(event.target);
		name.current = form.get('username').trim();
		setPending(true);
		const buyFor = player ?? (await lookup());
		if (buyFor) {
			const result = await call('/api/checkout', {
				body: JSON.stringify({ gift: form.has('gift'), name: buyFor.name, plan }),
				headers: { 'Content-Type': 'application/json' },
				method: 'POST'
			});
			// Stay pending while Stripe loads.
			if (result.url) return window.location.assign(result.url);
			setError(result.error);
		}
		setPending(false);
	}

	return (
		<form className="l4c-form requires-js" onSubmit={submit}>
			<div className="shop-plans">
				<SegmentedControl label="Price" options={plans} value={plan} onChange={changePlan} />
			</div>
			<TextField
				label="Minecraft username"
				error={error}
				name="username"
				maxLength={16}
				autoCapitalize="none"
				autoComplete="off"
				spellCheck={false}
				required
				onChange={changeName}
			/>
			<Checkbox name="gift">This is a gift</Checkbox>
			<Button type="submit" className="aria-disabled:opacity-55" aria-disabled={pending}>
				Checkout
			</Button>
			<div aria-live="polite" className="shop-player">
				{player ? (
					<>
						<Image src={`https://mc-heads.net/body/${player.uuid}/right/`} alt="" width={50} height={120} draggable={false} unoptimized />
						{player.name}
					</>
				) : (
					<svg viewBox="0 0 50 120" width={50} height={120} aria-hidden="true">
						<path d="M25 2 45 11 25 20 5 11Z" />
						<path opacity=".7" d="M5 11 25 20V44L5 35ZM0 37 25 48V116L10 109V81L0 76Z" />
						<path opacity=".4" d="M45 11V35L25 44V20ZM50 37V76L40 81V109L25 116V48Z" />
					</svg>
				)}
			</div>
		</form>
	);
}

export default function Shop() {
	return (
		<>
			<PageHero scene={ranks} title="Support Left4Craft">
				<p>Help keep the server running.</p>
			</PageHero>
			<div className="grid gap-6 md:grid-cols-2">
				<Panel className="grid min-w-0 content-start gap-5">
					<h2 className="shop-title">Patron Rank</h2>
					<Checkout />
					<p className="static-only">Enable JavaScript to check out.</p>
					<div className="shop-links">
						<a href="/shop/history">Purchase history</a>
						<a href="/api/portal">Cancel renewal</a>
					</div>
				</Panel>
				<Panel className="grid min-w-0 content-start gap-5">
					<ul className="shop-perks">
						<li>Patron tag</li>
						<li>
							<span className="shop-vibrant">Vibrant</span> nicknames
						</li>
						<li>Pets, balloons, particle trails and death effects</li>
						<li>10 homes instead of 3</li>
						<li>16 Creative plots instead of 4</li>
						<li>/craft, /enderchest, and /back on death</li>
						<li>Any player’s head in Creative</li>
					</ul>
					<p>
						Or earn it with an 8-week voting streak. <a href="/vote">Vote</a>
					</p>
				</Panel>
				<Panel className="grid min-w-0 gap-4 md:col-span-2">
					<OnlineTime />
					<p>Left4Craft is free to play. Thanks to our generous community, we’ve been online for over 13 years.</p>
					<p>
						We are committed to providing a fair gameplay experience to all players, regardless of whether they support us financially. In fact, our
						only paid rank can be earned for free by <a href="/vote">voting</a>.
					</p>
				</Panel>
			</div>
		</>
	);
}
