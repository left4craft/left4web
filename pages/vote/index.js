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
	},
	{
		href: 'https://minecraft-mp.com/server/27140/vote/',
		label: 'Minecraft MP'
	},
	{
		href: 'https://minecraft.buzz/vote/left4craft',
		label: 'Minecraft Buzz'
	},
	{
		href: 'https://www.planetminecraft.com/server/left4craft-survival-horde-no-lag-247/vote/',
		label: 'Planet Minecraft'
	},
	{
		href: 'https://modrinth.com/server/left4craft',
		label: 'Modrinth',
		profileOnly: true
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
					Your votes help new players find us. Earn <strong>$100 in-game</strong> per confirmed vote on participating sites.
				</p>
			</PageHero>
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
								{sequence.site.profileOnly ? 'After visiting' : 'After voting on'} {sequence.site.label}, close its tab to{' '}
								{next ? 'open the next site' : 'finish'}.
							</p>
						) : sequence ? (
							<div role="alert" className="text-(--l4c-danger)">
								Your browser blocked {sequence.site.label}. You can also use the links below.
							</div>
						) : null}
					</div>
					<span className="ml-auto text-sm font-bold tabular-nums">
						{visited.length} of {sites.length} opened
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
			</div>
		</>
	);
}
