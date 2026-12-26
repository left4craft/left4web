import { ButtonLink, ServerAddress } from '@left4craft/ui';
import { Box, ChevronDown } from 'lucide-react';
import Head from 'next/head';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { discord, serverAddress, wiki } from '../../utils/links';
import { JoinSteps, PlayLabel } from '../join';
import { ModeIcon } from '../mode_icon';
import { Panorama } from '../panorama';
import { selectView } from './entry';
import { Icon } from './icon';
import { modes, pad, stops } from './tour';

function Play({ mode }) {
	return (
		<a className="primary" data-dialog="connect" aria-haspopup="dialog" href="/join">
			<PlayLabel mode={mode} />
		</a>
	);
}

function Actions() {
	return (
		<div className="site-actions">
			<a className="site-switch" href="/?view=classic">
				<Icon name="classic" />
				Classic site
			</a>
			<Play />
		</div>
	);
}

function TourHeader() {
	return (
		<header>
			<a className="brand" draggable={false} href="#spawn" aria-label="Left4Craft home">
				<Image draggable={false} src="/images/logo.png" width="40" height="40" alt="" loading="eager" />
				<span>Left4Craft</span>
			</a>
			<Actions />
			<button type="button" className="circle menu" aria-label="Open menu" aria-haspopup="dialog" data-dialog="guide">
				<Icon name="menu" />
			</button>
		</header>
	);
}

function Home() {
	return (
		<section id="home" className="frame home-hero" data-id="spawn">
			<Panorama />
			<div className="headline">
				<span className="kicker">Minecraft Java Edition · Since 2013</span>
				<h1>
					A small server
					<br /> with a long history.
				</h1>
				<p className="intro">
					We’ve got players from all over the world. Our main game is semi-vanilla Survival, and we’d love to have a few more regulars.
				</p>
			</div>
			<div className="actions">
				<ServerAddress address={serverAddress} className="address" />
				<ButtonLink href="/?view=3d" className="switch-tour" size="small">
					<Box size={18} aria-hidden="true" />
					3D tour
				</ButtonLink>
			</div>
			<nav className="modes" aria-label="Explore game modes">
				{modes.map((s) => (
					<button key={s.id} type="button" data-jump={stops.indexOf(s)}>
						<ModeIcon mode={s.wiki} />
						{s.title}
					</button>
				))}
			</nav>
		</section>
	);
}

function Chapter({ stop: s }) {
	const link = s.path ? ['Game guide', s.path, 'book'] : s.link;
	return (
		<section className="frame chapter" data-id={s.id}>
			<p className="kicker">
				{s.wiki && <ModeIcon mode={s.wiki} />}
				{s.eyebrow}
			</p>
			<h2>{s.title}</h2>
			<p className="description">{s.copy}</p>
			<div className="detail-actions">
				<Play mode={s.wiki && s.title} />
				{link ? (
					<a href={link[1]} aria-label={s.path ? `${s.title} game guide` : undefined}>
						{link[0]}
						<Icon name={link[2]} />
					</a>
				) : (
					<ServerAddress address={serverAddress} className="address" />
				)}
			</div>
		</section>
	);
}

function Controls() {
	return (
		<>
			<nav id="rail" aria-label="Tour stops">
				<div id="rail-fill" aria-hidden="true" />
				{stops.map((s, i) => (
					<button type="button" key={s.id} data-jump={i}>
						<span>{s.title}</span>
					</button>
				))}
			</nav>
			<div className="controls">
				<div id="loading">
					<div className="meter-label">
						<label htmlFor="load">Loading spawn</label>
						<span id="percent" aria-hidden="true">
							0%
						</span>
					</div>
					<progress id="load" max="100" value="0" />
				</div>
				<button type="button" id="explore" hidden>
					<span>Keep exploring</span>
					<ChevronDown size={24} aria-hidden="true" />
				</button>
			</div>
			<footer>
				<button type="button" className="circle" id="full" aria-label="Enter fullscreen" title="Enter fullscreen">
					<Icon name="expand" />
					<Icon name="shrink" />
				</button>
			</footer>
		</>
	);
}

function Close() {
	return (
		<button type="button" className="circle close" aria-label="Close">
			<Icon name="close" />
		</button>
	);
}

function Dialogs({ mode }) {
	return (
		<>
			<dialog id="connect" aria-labelledby="connect-title">
				<Close />
				<button type="button" id="back" hidden>
					<Icon name="left" />
					Back to menu
				</button>
				<p className="kicker">Minecraft Java Edition</p>
				<h2 id="connect-title">{mode ? `Play ${mode.title}` : 'How to join Left4Craft'}</h2>
				<p>Join for free with a Java Edition account.</p>
				<ServerAddress address={serverAddress} className="address" />
				<JoinSteps mode={mode} />
				<div className="links">
					<a href="/join">
						<Icon name="book" />
						Joining guide
					</a>
					<a href={discord}>
						<Icon name="discord" />
						Ask on Discord
					</a>
				</div>
			</dialog>
			<dialog id="guide" aria-labelledby="guide-title">
				<Close />
				<p className="kicker">Left4Craft</p>
				<h2 id="guide-title">Explore spawn</h2>
				<div id="chapters">
					{stops.map((s, i) => (
						<button key={s.id} type="button" data-jump={i}>
							<small>{pad(i + 1)}</small>
							{s.title}
						</button>
					))}
				</div>
				<div className="menu-actions">
					<Actions />
				</div>
				<div className="links">
					<a href={wiki}>Wiki</a>
					<a href="/shop">Shop</a>
					<a href={discord}>Discord</a>
					<a href={`${wiki}/rules/`}>Rules</a>
					<a href="/vote">Vote</a>
					<a href="https://status.left4craft.com/">Status</a>
					<a href="/punishments">Punishments</a>
					<a href="/tos">Terms</a>
					<a href="/privacy">Privacy</a>
					<a href="https://github.com/Left4Craft">GitHub</a>
				</div>
			</dialog>
			<div role="status" id="status" className="sr-only" />
		</>
	);
}

export function SpawnTour() {
	const root = useRef(null);
	const [mode, setMode] = useState();
	useEffect(() => {
		const html = document.documentElement;
		if (!html.dataset.tour) return;
		const element = root.current;
		const controller = new AbortController();
		const { signal } = controller;
		function fallback() {
			if (signal.aborted) return;
			controller.abort();
			clearTimeout(loading);
			for (const dialog of element.querySelectorAll('dialog[open]')) dialog.close();
			const id = html.dataset.tour;
			delete html.dataset.tour;
			delete html.dataset.canTour;
			const target = id === 'play' ? 'join' : ['community', 'plugins'].includes(id) ? 'community' : modes.some((s) => s.id === id) ? id : 'main';
			if (target !== 'main') document.getElementById(target).scrollIntoView();
			else window.scrollTo(0, 0);
		}
		const loading = setTimeout(fallback, 30000);
		import('./controller')
			.then(({ start }) => {
				if (!signal.aborted && html.dataset.tour) {
					clearTimeout(loading);
					start(element, { fallback, setMode, signal });
				}
			})
			.catch(fallback);
		return () => {
			controller.abort();
			clearTimeout(loading);
			if (!element.isConnected) {
				delete html.dataset.tour;
				delete html.dataset.canTour;
				html.style.removeProperty('--poster');
			}
		};
	}, []);
	return (
		<>
			<Head>
				<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
				<script>{selectView}</script>
			</Head>
			<div id="tour" ref={root}>
				<div className="environment" aria-hidden="true">
					<div id="poster" />
					<canvas id="scene" />
					<div className="scrim" />
					<div className="side-shade" />
				</div>
				<TourHeader />
				<div className="stage">
					<Home />
					{stops.slice(1).map((s) => (
						<Chapter key={s.id} stop={s} />
					))}
					<Controls />
				</div>
				<Dialogs mode={mode} />
			</div>
		</>
	);
}
