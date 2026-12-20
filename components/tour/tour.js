import { discord, serverAddress, wiki } from '../../utils/links.js';

export const stops = [
	{ id: 'spawn', title: 'Spawn' },
	{
		copy: 'You decide who can build on your land. We don’t allow griefing or raiding, and PvP is by mutual consent. Staff can undo damage even if you never claimed your base.',
		cover: {
			alt: 'Wooden docks and a striped lighthouse reflected in the water on Left4Craft Survival',
			name: 'survival-harbor'
		},
		eyebrow: 'Semi-vanilla',
		id: 'survival',
		path: '/survival',
		tip: 'Place your first chest on unclaimed ground to protect a 9 × 9 area.',
		title: 'Survival',
		wiki: 'survival'
	},
	{
		copy: 'We’ve made over a dozen minigames for Left4Craft. Four people are enough for a match, and we pick six different games at random each time.',
		cover: {
			alt: 'Floating parkour blocks winding up the cliff above the Party Games lobby',
			name: 'party-lobby'
		},
		eyebrow: '4 players to start',
		id: 'party',
		path: '/party-games',
		tip: 'Bring at least three friends or find a group on Discord.',
		title: 'Party Games',
		wiki: 'partygames'
	},
	{
		copy: 'We’ve got thousands of builds in Creative, some over a decade old. Everyone gets a plot and free access to a selection of WorldEdit tools.',
		cover: {
			alt: 'Blue domes overlooking a twisting glass spire and rows of pink trees on Left4Craft Creative',
			name: 'creative-towers'
		},
		eyebrow: '101 × 101 plots',
		id: 'creative',
		path: '/creative',
		tip: 'Use /p auto to claim a nearby plot.',
		title: 'Creative',
		wiki: 'creative'
	},
	{
		copy: `It’s free to play with a Java Edition account. Add ${serverAddress} in Multiplayer, then type /survival in the Hub.`,
		eyebrow: 'Minecraft Java Edition',
		id: 'play',
		title: 'Join Left4Craft'
	},
	{
		copy: 'Hundreds of people have played on Left4Craft over the years. A few of the people who joined in the early days still play here.',
		eyebrow: 'Since 2013',
		id: 'community',
		link: ['Join Discord', discord, 'discord'],
		title: 'Our community'
	},
	{
		copy: 'Survival, Creative and Party Games run on separate servers. We wrote our own chat plugin so everyone can talk to each other, including people on Discord.',
		eyebrow: 'Made by Left4Craft',
		id: 'plugins',
		link: ['Link your accounts', `${wiki}/discord/sync/`, 'discord'],
		title: 'Chat across worlds'
	},
	{
		copy: 'Type /survival in the Hub to start. Right-click your compass to see the other games.',
		eyebrow: 'Left4Craft · Java Edition',
		id: 'sky',
		title: 'See you at spawn'
	}
];
export const pad = (n) => String(n).padStart(2, '0');
export const fileFor = (i, portrait) => `/views/${stops[i].id}${portrait ? '-mobile' : ''}.webp`;
export const joinStep = stops.findIndex((s) => s.id === 'play');
export const last = stops.length - 1;
export const modes = stops.filter((s) => s.wiki);
export const aliases = {
	information: 'play',
	join: 'play',
	mines: 'plugins',
	parkour: 'party',
	partygames: 'party',
	team: 'community'
};
export const indexOfHash = (hash) => {
	const key = hash.replace(/^#/, '');
	return Math.max(
		0,
		stops.findIndex((s) => s.id === (aliases[key] || key))
	);
};
