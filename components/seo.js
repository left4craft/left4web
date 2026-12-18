import Head from 'next/head';
import { useRouter } from 'next/router';
import { origin } from '../utils/links';
import { modes } from './tour/tour';

const pages = {
	'/': {
		description:
			'Join Left4Craft, a small Minecraft Java community since 2013. Play semi-vanilla Survival with land claims, build on Creative plots or try custom minigames.',
		title: 'Left4Craft — Small Minecraft Survival Server Since 2013'
	},
	'/creative': {
		description:
			'Claim a 101 × 101 Creative plot on Left4Craft. Test redstone, plan a Survival base and choose when friends can build with you in Minecraft Java Edition.',
		title: 'Minecraft Creative Plot Server • 101 × 101 Plots | Left4Craft'
	},
	'/join': {
		description:
			'Connect to mc.left4craft.org in Minecraft Java Edition. Find Survival from the Hub, protect your first home and get help if you can’t connect.',
		title: 'How to Join Left4Craft — Minecraft Server IP and Setup'
	},
	'/party-games': {
		description:
			'Play six rounds of Minecraft minigames on Left4Craft. Four players start the countdown. See how scoring works in Party Games and how to join from Java Edition.',
		title: 'Minecraft Party Games Server • Spleef & TNT Run | Left4Craft'
	},
	'/privacy': {
		description:
			'Read how Left4Craft collects and uses information on its website, including account details, log files and cookies, and learn about your privacy rights.',
		title: 'Privacy Policy | Left4Craft'
	},
	'/shop': {
		description:
			'Compare Left4Craft ranks, monthly and annual prices, and perks for Survival and Creative. See how the free trial works or choose a lifetime rank.',
		title: 'Minecraft Server Ranks and Perks | Left4Craft Shop'
	},
	'/shop/products': {
		description:
			'Browse one-time purchases for Left4Craft. Compare lifetime Minecraft ranks, cosmetic coins and chest keys without a recurring subscription.',
		title: 'Lifetime Ranks, Cosmetic Coins and Keys | Left4Craft Shop'
	},
	'/survival': {
		description:
			'Join Left4Craft’s small semi-vanilla Minecraft Survival server. Protect your first home, build with friends and trade on the player market. PvP is by agreement.',
		title: 'Semi-Vanilla Minecraft Survival Server with Land Claims | Left4Craft'
	},
	'/tos': {
		description:
			'Read the terms for using the Left4Craft website and shop, including purchase conditions, subscription billing, cancellations and refunds.',
		title: 'Terms of Service | Left4Craft'
	},
	'/vote': {
		description:
			'Vote for Left4Craft on Minecraft server lists to earn in-game rewards and help new players discover our community. Vote one site at a time or open the full list.',
		title: 'Vote for Left4Craft and Earn Minecraft Rewards'
	}
};

const utilityTitles = {
	'/404': 'Page Not Found',
	'/500': 'Server Error',
	'/login': 'Log In',
	'/onboarding/guangxin': 'FizzBuzz — Guangxin',
	'/onboarding/james': 'FizzBuzz — James',
	'/onboarding/kylernorr8': 'FizzBuzz — kylernorr8',
	'/onboarding/trevor': 'FizzBuzz — Trevor',
	'/onboarding/trevordemo': 'FizzBuzz — Trevor’s demo',
	'/punishments/[[...args]]': 'Punishments',
	'/shop/history': 'Purchase History',
	'/shop/products/checkout': 'Checkout',
	'/shop/subscription/checkout': 'Rank Subscription Checkout',
	'/shop/success': 'Order Confirmation',
	'/vote/finished': 'Voting Complete'
};

const website = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	name: 'Left4Craft',
	url: `${origin}/`
};

export function Seo() {
	const { pathname } = useRouter();
	const page = pages[pathname];
	if (!page) {
		const title = utilityTitles[pathname];
		return (
			<Head>
				{title && <title>{`${title} | Left4Craft`}</title>}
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
