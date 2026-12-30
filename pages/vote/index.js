import { Button, ButtonLink, Panel, TextField, VoteList } from '@left4craft/ui';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import { PhotoHero } from '../../components/photo_hero';
import { PlayerSkin } from '../../components/player_skin';
import { ResetCountdown, StreakStatus, useStreak } from '../../components/streak';
import { getLeaderboard } from '../../utils/streaks';

const perks = [
	['Any vote', '/back on death for 36h'],
	['1 week', '/craft and /enderchest'],
	['2 weeks', '10 homes'],
	['4 weeks', 'Monotone /nick'],
	['6 weeks', '16 Creative plots'],
	[
		'8 weeks',
		<a key="patron" className="underline" href="/shop">
			Patron
		</a>
	]
];

// The most visited lists come first.
const sites = [
	{
		href: 'https://www.planetminecraft.com/server/left4craft-survival-horde-no-lag-247/vote/',
		label: 'Planet Minecraft'
	},
	{
		href: 'https://minecraft-mp.com/server/27140/vote/',
		label: 'Minecraft MP'
	},
	{
		href: 'https://minecraftservers.org/vote/691880',
		label: 'MinecraftServers.org'
	},
	{
		href: 'https://topg.org/minecraft-servers/server-685174',
		label: 'TopG'
	},
	{
		href: 'https://minecraft-server-list.com/server/394241/#vote',
		label: 'Minecraft Server List'
	},
	{
		href: 'https://minecraft.buzz/vote/left4craft',
		label: 'Minecraft Buzz'
	}
];

const days = (count) => `${count} ${count === 1 ? 'day' : 'days'}`;

function Perks() {
	return (
		<Panel className="flex min-w-0 flex-col gap-5">
			<h2 className="shop-title">Perks</h2>
			<dl className="vote-perks">
				{perks.map(([time, perk]) => (
					<div key={time}>
						<dt>{time}</dt>
						<dd>{perk}</dd>
					</div>
				))}
			</dl>
		</Panel>
	);
}

function Streak() {
	const { changeName, error, name, player } = useStreak();
	return (
		<Panel className="grid min-w-0 gap-5">
			<h2 className="shop-title">How streaks work</h2>
			<p>Server lists rank servers by votes. The higher up we are, the easier it is for new players to find us.</p>
			<p>
				Vote on 3 different sites today to add a day to your streak. You start with 2 freezes in case you miss a day and get one back every 5 days of
				your streak.
			</p>
			<div className="requires-js grid min-w-0 items-center gap-5 md:grid-cols-2">
				<div className="grid min-w-0 gap-4">
					<TextField
						label="Minecraft username"
						error={error}
						maxLength={16}
						autoCapitalize="none"
						autoComplete="off"
						spellCheck={false}
						value={name}
						onChange={(event) => changeName(event.target.value)}
					/>
					<p>
						Today’s votes reset in <ResetCountdown />
					</p>
				</div>
				<div aria-live="polite" className="shop-player">
					<PlayerSkin uuid={player?.uuid} />
					{player && (
						<div className="vote-player">
							{player.name}
							<strong>{player.today}/3 today</strong>
							<StreakStatus player={player} />
						</div>
					)}
				</div>
			</div>
		</Panel>
	);
}

function Leaderboard({ leaders, record }) {
	return (
		<Panel className="grid min-w-0 content-start gap-5">
			<h2 className="shop-title">Streaks</h2>
			{leaders.length ? (
				<ol className="vote-leaders">
					{leaders.map((leader) => (
						<li key={leader.uuid}>
							<Image src={`/api/minecraft/gethead/${leader.uuid}`} alt="" width={32} height={32} draggable={false} />
							<span>{leader.name}</span>
							<strong>{days(leader.streak)}</strong>
						</li>
					))}
				</ol>
			) : (
				<p>No streaks yet.</p>
			)}
			{record && (
				<p>
					Record: {record.name}, {days(record.best)}
				</p>
			)}
		</Panel>
	);
}

export default function Vote({ leaders, record }) {
	const router = useRouter();
	const [visited, setVisited] = useState([]);
	const [sequence, setSequence] = useState(null);
	const next = sites.find((site) => !visited.includes(site.href));

	const markOpened = useCallback(({ href }) => {
		setVisited((previous) => (previous.includes(href) ? previous : [...previous, href]));
	}, []);

	const openNext = useCallback(() => {
		if (!next) {
			setSequence(null);
			void router.push('/vote/finished');
			return;
		}

		const tab = window.open(next.href, '_blank');
		if (tab) {
			// Keep the handle to watch for closure without exposing this window to the directory.
			tab.opener = null;
			markOpened(next);
		}
		setSequence({ site: next, tab });
	}, [markOpened, next, router]);

	function visit(site) {
		setSequence(null);
		markOpened(site);
	}

	useEffect(() => {
		if (!sequence?.tab) return;
		const timer = window.setInterval(() => {
			if (!sequence.tab.closed) return;
			window.clearInterval(timer);
			openNext();
		}, 400);

		return () => window.clearInterval(timer);
	}, [openNext, sequence]);

	return (
		<>
			<PhotoHero photo="vote" title="Vote">
				<p className="text-base">
					Your votes help new players find us. Earn <strong>$100 in-game</strong> per site, once a day.
				</p>
			</PhotoHero>
			<div className="grid gap-5">
				<div className="requires-js flex flex-wrap items-center gap-3 md:gap-5">
					{sequence?.tab ? (
						<Button variant="secondary" onClick={() => setSequence(null)}>
							Stop opening sites
						</Button>
					) : next ? (
						<Button onClick={openNext}>{sequence ? 'Open next site' : 'Open sites in order'}</Button>
					) : (
						<ButtonLink variant="primary" href="/vote/finished">
							Finish
						</ButtonLink>
					)}
					<div className="order-last w-full empty:hidden md:order-none md:flex-1" aria-live="polite">
						{sequence?.tab ? (
							<p>
								After voting on {sequence.site.label}, close its tab to {next ? 'open the next site' : 'finish'}.
							</p>
						) : sequence ? (
							<div role="alert" className="text-(--l4c-danger)">
								Your browser blocked {sequence.site.label}. Use the links below.
							</div>
						) : null}
					</div>
					<span className="ml-auto text-sm font-bold tabular-nums">
						{visited.length} of {sites.length} opened
					</span>
				</div>
				<VoteList sites={sites} visited={visited} onVisit={visit} />
			</div>
			<div className="grid gap-6 md:grid-cols-2">
				<Leaderboard leaders={leaders} record={record} />
				<Perks />
			</div>
			<Streak />
		</>
	);
}

export async function getStaticProps() {
	try {
		return { props: await getLeaderboard(), revalidate: 60 };
	} catch (error) {
		// On the live site, throwing keeps the last good page. A build may have no database.
		if (process.env.NEXT_PHASE !== 'phase-production-build') throw error;
		console.error('Could not load streaks', error.message);
		return { props: { leaders: [], record: null }, revalidate: 60 };
	}
}
