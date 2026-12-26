import Head from 'next/head';
import { useRouter } from 'next/router';
import { origin, serverAddress } from '../utils/links';
import { price } from '../utils/offers';
import { modes } from './tour/tour';

const pages = {
	'/': {
		description: `Join Left4Craft at ${serverAddress} for semi-vanilla Minecraft Java Survival. Claim land, trade with other players and choose who can build with you.`,
		title: 'Left4Craft — Small Minecraft Survival Server Since 2013'
	},
	'/creative': {
		description:
			'Claim a 101 × 101 Creative plot on Left4Craft. Test redstone, plan a Survival base and choose when friends can build with you in Minecraft Java Edition.',
		title: 'Minecraft Creative Plot Server • 101 × 101 Plots | Left4Craft'
	},
	'/join': {
		description: `Add ${serverAddress} to Minecraft Java Edition and type /survival in the Hub. Bedrock players also need a Java Edition account.`,
		title: 'How to Join Left4Craft — Minecraft Server IP and Setup'
	},
	'/party-games': {
		description:
			'Play six rounds of Minecraft minigames on Left4Craft. Four players start the countdown. See how scoring works in Party Games and how to join from Java Edition.',
		title: 'Minecraft Party Games Server • Spleef & TNT Run | Left4Craft'
	},
	'/privacy': {
		description:
			'Read how Left4Craft collects and uses information on its website, including purchases, log files and cookies, and learn about your privacy rights.',
		title: 'Privacy Policy | Left4Craft'
	},
	'/shop': {
		description: `Patron is ${price('monthly')} a month or ${price('forever')} once. Vibrant nicknames, 10 homes, 16 Creative plots, /craft, /enderchest, and /back on death.`,
		title: 'Support Left4Craft'
	},
	'/survival': {
		description:
			'Play semi-vanilla Survival on Left4Craft, a small Java server with land claims, a player economy, PvP by consent and old world downloads.',
		title: 'Semi-Vanilla Minecraft Survival with Land Claims | Left4Craft'
	},
	'/tos': {
		description:
			'Read the terms for using the Left4Craft website and shop, including purchase conditions, monthly billing, cancellations and refunds.',
		title: 'Terms of Service | Left4Craft'
	},
	'/vote': {
		description: 'Vote for Left4Craft on Minecraft server lists and earn $100 in-game per confirmed vote on participating sites.',
		title: 'Vote for Left4Craft and Earn Minecraft Rewards'
	}
};

const utilityTitles = {
	'/404': 'Page Not Found',
	'/500': 'Server Error',
	'/onboarding/guangxin': 'FizzBuzz — Guangxin',
	'/onboarding/james': 'FizzBuzz — James',
	'/onboarding/kylernorr8': 'FizzBuzz — kylernorr8',
	'/onboarding/trevor': 'FizzBuzz — Trevor',
	'/onboarding/trevordemo': 'FizzBuzz — Trevor’s demo',
	'/punishments/[[...args]]': 'Punishments',
	'/shop/history': 'Purchase history',
	'/shop/success': 'Patron',
	'/vote/finished': 'Voting Complete'
};

// Keep shared previews independent of the current player.
const utilityDescriptions = {
	'/punishments/[[...args]]':
		'Search Left4Craft moderation records by Minecraft username and check the dates and reasons for bans, kicks, mutes and warnings.'
};

const website = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	name: 'Left4Craft',
	publisher: {
		'@id': `${origin}/#organization`,
		'@type': 'Organization',
		logo: `${origin}/images/logo.png`,
		name: 'Left4Craft',
		sameAs: ['https://github.com/Left4Craft'],
		url: `${origin}/`
	},
	url: `${origin}/`
};

export function Seo() {
	const { pathname } = useRouter();
	const page = pages[pathname];
	if (!page) {
		const title = utilityTitles[pathname];
		const description = utilityDescriptions[pathname];
		return (
			<Head>
				{title && <title>{`${title} | Left4Craft`}</title>}
				{description && <meta name="description" content={description} />}
				<meta name="robots" content="noindex" />
			</Head>
		);
	}

	const { title, description } = page;
	const url = origin + pathname;
	const cover = modes.find((mode) => mode.path === pathname)?.cover;
	const image = cover ? `${origin}/images/games/${cover.name}.webp` : `${origin}/images/left4craft.jpg`;
	const imageAlt = cover?.alt ?? 'Flags above the rooftops of Avalon on the Left4Craft Minecraft server';
	return (
		<Head>
			<title>{title}</title>
			<meta name="description" content={description} />
			<meta name="robots" content="max-image-preview:large" />
			<link rel="canonical" href={url} />
			<meta property="og:type" content="website" />
			<meta property="og:site_name" content="Left4Craft" />
			<meta property="og:title" content={title} />
			<meta property="og:description" content={description} />
			<meta property="og:url" content={url} />
			<meta property="og:image" content={image} />
			<meta property="og:image:width" content={cover ? '1920' : '1200'} />
			<meta property="og:image:height" content={cover ? '1052' : '630'} />
			<meta property="og:image:alt" content={imageAlt} />
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:title" content={title} />
			<meta name="twitter:description" content={description} />
			<meta name="twitter:image" content={image} />
			<meta name="twitter:image:alt" content={imageAlt} />
			{pathname === '/' && <script type="application/ld+json">{JSON.stringify(website)}</script>}
		</Head>
	);
}
