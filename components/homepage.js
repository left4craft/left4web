import { BsArrowDown } from 'react-icons/bs';
import { PlayerHead, useHeadTracking } from './3d_head';
import { DiscordLink, discord, Join, PlayLink, ServerAddress, wiki } from './join';
import { Panorama } from './panorama';

const modes = [
	{
		description:
			'Play semi-vanilla Survival with land claims and a player economy. Protect your first home, trade with your neighbors or build a town together.',
		name: 'Survival',
		path: 'survival',
		player: 'eartharoid'
	},
	{
		description: 'Try out your next Survival base on a 101×101 plot, experiment with redstone or explore years of builds by other players.',
		name: 'Creative',
		path: 'creative',
		player: 'captain_sisko'
	},
	{
		description: 'Get a group of 4–8 players together for a round of Party Games. We built over a dozen minigames just for Left4Craft.',
		name: 'Party Games',
		path: 'partygames',
		player: 'cpt_myles'
	}
];

export function Homepage() {
	const cards = useHeadTracking();
	return (
		<main className="homepage text-white">
			<Panorama />
			<section className="welcome container mx-auto px-6 md:px-12" aria-labelledby="welcome-heading">
				<div className="welcome-copy">
					<h1 id="welcome-heading" className="font-bold">
						Small Community Minecraft
					</h1>
					<p className="mt-5 max-w-lg text-lg sm:text-xl font-medium">
						We’ve been building together since 2013. Join Left4Craft for free and play semi-vanilla Survival on Java Edition.
					</p>
					<div className="flex gap-4 mt-7 mb-3">
						<PlayLink />
						<DiscordLink />
					</div>
					<ServerAddress />
				</div>
				<a className="down-arrow" href="#survival" aria-label="Explore the server">
					<BsArrowDown className="motion-safe:animate-bounce" aria-hidden="true" />
				</a>
			</section>
			<div ref={cards} className="max-w-6xl px-5 sm:px-8 mx-auto text-center">
				<section id="survival" aria-label="Game modes" className="feature-row">
					{modes.map(({ name, player, description, path }) => (
						<a key={player} className="feature" href={`${wiki}/gamemodes/${path}/`}>
							<PlayerHead player={player} />
							<h2>{name}</h2>
							<p>{description}</p>
						</a>
					))}
				</section>
				<section id="community" aria-label="Community" className="feature-row">
					<article className="feature">
						<PlayerHead player="snickreny" />
						<h2>Since 2013</h2>
						<p>
							Left4Craft has been online since November 2013. Meet the people behind the builds and find someone to play with on{' '}
							<a href={discord}>Discord</a>.
						</p>
					</article>
					<article className="feature">
						<PlayerHead player="twigo" />
						<h2>Custom Code</h2>
						<p>
							We write our own plugins and maintain this website ourselves. You can explore our open source projects on{' '}
							<a href="https://github.com/Left4Craft">GitHub</a>.
						</p>
					</article>
					<article className="feature">
						<PlayerHead player="xtimbo" />
						<h2>Blazing Fast</h2>
						<p>
							We run our own servers to keep gameplay smooth. Check the <a href="https://status.left4craft.org/">status page</a> for uptime and
							performance.
						</p>
					</article>
				</section>
			</div>
			<Join />
		</main>
	);
}
