import { ButtonLink, GameModeCard, Panel, ServerAddress } from '@left4craft/ui';
import { discord, wiki } from '../utils/links';
import { PlayerHead, useHeadTracking } from './3d_head';
import { Campfire } from './campfire';
import { JoinSteps } from './join';
import { SpawnTour } from './tour';

const modes = [
	{
		description: 'Claim land, trade with other players and build a town together.',
		name: 'Survival',
		path: 'survival'
	},
	{
		description: 'Test redstone or plan your next base on your own 101 × 101 plot.',
		id: 'creative',
		name: 'Creative',
		path: 'creative'
	},
	{
		description: 'Gather 4–8 players for a round of minigames we built for Left4Craft.',
		id: 'party',
		name: 'Party Games',
		path: 'partygames'
	}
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
			<h2 id="community-heading">Meet your neighbors</h2>
			<p>Show us your latest build or find a fourth for Party Games.</p>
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
						{modes.map(({ id, name, description, path }) => (
							<GameModeCard key={path} id={id} mode={path} name={name} href={`${wiki}/gamemodes/${path}/`}>
								{description}
							</GameModeCard>
						))}
					</div>
				</section>
				<div className="grid gap-6 md:grid-cols-2">
					<Panel id="join" className="flex flex-col items-start gap-5" aria-labelledby="join-heading" tabIndex={-1}>
						<h2 id="join-heading">
							<span id="play">How to join Left4Craft</span>
						</h2>
						<ServerAddress />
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
