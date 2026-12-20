import { ButtonLink, GameModeCard, Panel, ServerAddress } from '@left4craft/ui';
import { discord, serverAddress, wiki } from '../utils/links';
import { PlayerHead, useHeadTracking } from './3d_head';
import { Campfire } from './campfire';
import { JoinSteps } from './join';
import { SpawnTour } from './tour';
import { modes } from './tour/tour';

const cards = [
	['survival', 'Semi-vanilla Survival with land claims, player trading and PvP by consent.'],
	['creative', '101 × 101 plots, free WorldEdit tools and over a decade of player builds.'],
	['party', 'We’ve made over a dozen minigames. Four players can start a match.']
];

function Community() {
	const players = useHeadTracking();
	return (
		<section id="community" className="home-community" aria-labelledby="community-heading">
			<Campfire />
			<div ref={players} className="flex justify-center gap-2">
				{['eartharoid', 'captain_sisko', 'cpt_myles', 'snickreny', 'twigo', 'xtimbo'].map((player) => (
					<PlayerHead key={player} player={player} />
				))}
			</div>
			<h2 id="community-heading">Our community</h2>
			<p>Hundreds of people have played on Left4Craft over the years. A few of the people who joined in the early days still play here.</p>
			<p>
				<a className="underline" href={`${wiki}/discord/sync/`}>
					Link your accounts
				</a>{' '}
				to chat with people in game from Discord.
			</p>
			<ButtonLink href={discord}>Join Discord</ButtonLink>
		</section>
	);
}

export function Homepage() {
	return (
		<>
			<SpawnTour />
			<div className="home-content">
				<section id="survival" aria-labelledby="modes-heading">
					<div className="flex items-center gap-4">
						<h2 id="modes-heading">Game modes</h2>
						<span className="h-px flex-1 bg-current/15" />
						<a className="text-sm font-bold hover:underline" href={`${wiki}/welcome/`}>
							Player guide <span aria-hidden="true">↗</span>
						</a>
					</div>
					<div className="grid gap-x-5 gap-y-10 pt-10 md:grid-cols-3">
						{cards.map(([id, description]) => {
							const { title, wiki: mode, path } = modes.find((stop) => stop.id === id);
							return (
								<GameModeCard key={path} id={id === 'survival' ? undefined : id} mode={mode} name={title} href={path} draggable={false}>
									{description}
								</GameModeCard>
							);
						})}
					</div>
				</section>
				<div className="grid gap-6 md:grid-cols-2">
					<Panel id="join" className="flex flex-col items-start gap-5" aria-labelledby="join-heading" tabIndex={-1}>
						<h2 id="join-heading">
							<span id="play">How to join Left4Craft</span>
						</h2>
						<ServerAddress address={serverAddress} />
						<JoinSteps />
						<a className="font-bold hover:underline" href="/join#help">
							Bedrock setup and troubleshooting <span aria-hidden="true">→</span>
						</a>
					</Panel>
					<Community />
				</div>
			</div>
		</>
	);
}
