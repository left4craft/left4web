import { useEffect, useState } from 'react';
import { nextVoteDay } from '../utils/vote_day';

const KEY = 'username';

async function lookup(name) {
	try {
		const response = await fetch(`/api/streak/${encodeURIComponent(name)}`);
		return await response.json();
	} catch {
		return { error: 'Could not check that name. Try again.' };
	}
}

// The username this browser used last, and that player's streak.
export function useStreak() {
	const [name, setName] = useState('');
	const [player, setPlayer] = useState(null);
	const [error, setError] = useState('');

	useEffect(() => {
		try {
			setName(localStorage.getItem(KEY) ?? '');
		} catch {
			// The browser may block storage.
		}
	}, []);

	useEffect(() => {
		const wanted = name.trim();
		if (!wanted) return;
		let latest = 0;
		const timers = [];
		let reset;

		async function load() {
			const request = ++latest;
			const result = await lookup(wanted);
			if (request !== latest) return;
			setError(result.error ?? '');
			if (!result.error) setPlayer(result);
		}

		// Voting happens in other tabs, and a vote can take a few seconds to arrive.
		function check() {
			if (!document.hidden) timers.push(setTimeout(load, 500), setTimeout(load, 10000));
		}

		check();
		function onNextDay() {
			reset = setTimeout(
				() => {
					load();
					onNextDay();
				},
				nextVoteDay(Date.now()) - Date.now() + 1000
			);
		}
		onNextDay();
		document.addEventListener('visibilitychange', check);
		return () => {
			latest = -1;
			timers.forEach(clearTimeout);
			clearTimeout(reset);
			document.removeEventListener('visibilitychange', check);
		};
	}, [name]);

	function changeName(value) {
		setName(value);
		setPlayer(null);
		setError('');
		try {
			localStorage.setItem(KEY, value.trim());
		} catch {
			// The browser may block storage.
		}
	}

	return { changeName, error, name, player };
}

export const streakText = (days) => (days ? `${days}-day voting streak` : 'No voting streak');

export function StreakStatus({ player }) {
	if (player.restorable && !player.streak) return `Last chance to restore your ${player.restorable}-day voting streak!`;
	if (player.ending)
		return (
			<span>
				Your {player.streak}-day voting streak ends in <ResetCountdown />
			</span>
		);
	return streakText(player.streak);
}

export function ResetCountdown() {
	const [now, setNow] = useState();
	useEffect(() => {
		const tick = () => setNow(Date.now());
		tick();
		const timer = setInterval(tick, 1000);
		return () => clearInterval(timer);
	}, []);
	const seconds = now ? Math.floor((nextVoteDay(now) - now) / 1000) : 0;
	return (
		<span role="timer" className="tabular-nums">
			{now ? `${Math.floor(seconds / 3600)}h ${Math.floor(seconds / 60) % 60}m ${seconds % 60}s` : null}
		</span>
	);
}
