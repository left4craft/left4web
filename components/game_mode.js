import { ServerAddress } from '@left4craft/ui';
import Image from 'next/image';
import { serverAddress } from '../utils/links';
import { recommendedVersion } from './join';
import { modes } from './tour/tour';

export function Screenshot({ name, alt, caption, lead = false }) {
	return (
		<figure className={lead ? 'mode-lead' : undefined}>
			<Image
				draggable={false}
				src={`/images/games/${name}.webp`}
				alt={alt}
				width={1920}
				height={1052}
				loading={lead ? 'eager' : 'lazy'}
				fetchPriority={lead ? 'high' : 'auto'}
			/>
			{caption && <figcaption>{caption}</figcaption>}
		</figure>
	);
}

export function GameMode({ id, intro, children }) {
	const mode = modes.find((stop) => stop.id === id);
	return (
		<article className="mode-story">
			<header>
				<h1>{mode.title}</h1>
				<p>{intro}</p>
			</header>
			<Screenshot lead {...mode.cover} />
			{children}
			<footer>
				<div>
					<h2>Play {mode.title}</h2>
					<p>
						<a href="/join">Join Left4Craft</a> on Minecraft Java Edition {recommendedVersion} and type <code>{`/${mode.wiki}`}</code> in the Hub.
					</p>
				</div>
				<ServerAddress address={serverAddress} />
			</footer>
			<nav aria-label="Other game modes">
				{modes
					.filter((stop) => stop !== mode)
					.map((stop) => (
						<a key={stop.id} href={stop.path}>
							{stop.title} <span aria-hidden="true">→</span>
						</a>
					))}
			</nav>
		</article>
	);
}
