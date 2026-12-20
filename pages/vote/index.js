import { Button, ButtonLink, PageHero, VoteList } from '@left4craft/ui';
import { vote } from '@left4craft/ui/scenes/vote';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';

const sites = [
	{
		href: 'https://topg.org/minecraft-servers/server-685174',
		label: 'TopG'
	},
	{
		href: 'https://minecraft-server-list.com/server/394241/#vote',
		label: 'Minecraft Server List'
	},
	{
		href: 'https://minecraftservers.org/vote/691880',
		label: 'MinecraftServers.org'
	}
];

const extraSites = [
	{
		href: 'https://minecraft-mp.com/server/27140/vote/',
		label: 'Minecraft MP'
	},
	{
		href: 'https://minecraft.buzz/vote/left4craft',
		label: 'Minecraft Buzz'
	}
];

export default function Vote() {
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
			<PageHero scene={vote} title="Vote for Left4Craft">
				<p className="text-base">
					Your votes help new players find us. Each confirmed vote adds <strong>$100</strong> to your in-game balance.
				</p>
			</PageHero>
			<div className="grid gap-5">
				<div className="requires-js flex flex-wrap items-center gap-3 md:gap-5">
					{sequence?.tab ? (
						<Button variant="secondary" onClick={() => setSequence(null)}>
							Stop opening sites
						</Button>
					) : next ? (
						<Button onClick={openNext}>{sequence ? 'Open next site' : 'Open recommended sites'}</Button>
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
								Your browser blocked {sequence.site.label}. You can also use the links below.
							</div>
						) : null}
					</div>
					<span className="ml-auto text-sm font-bold tabular-nums">
						{sites.filter((site) => visited.includes(site.href)).length} of {sites.length} opened
					</span>
				</div>
				<VoteList
					sites={sites}
					visited={visited}
					onVisit={(site) => {
						setSequence(null);
						markOpened(site);
					}}
				/>
				<details>
					<summary className="cursor-pointer font-bold">More voting sites</summary>
					<VoteList
						sites={extraSites}
						visited={visited}
						onVisit={(site) => {
							setSequence(null);
							markOpened(site);
						}}
					/>
				</details>
			</div>
		</>
	);
}
