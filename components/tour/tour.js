export const stops = [
	{ id: 'spawn', title: 'Spawn' },
	{
		copy: 'Build your first home on protected land. Trade with other players, invite friends to your claim and turn a few houses into a town.',
		eyebrow: 'Semi-vanilla',
		id: 'survival',
		tip: 'Place your first chest to protect a 9 × 9 area.',
		title: 'Survival',
		wiki: 'survival'
	},
	{
		copy: 'Race across crumbling floors in TNT Run, dig the ground out from under friends in Spleef and chase the high score in over a dozen minigames.',
		eyebrow: '4–8 players',
		id: 'party',
		tip: 'Bring at least three friends or find a group on Discord.',
		title: 'Party Games',
		wiki: 'partygames'
	},
	{
		copy: 'Plan your next Survival base with unlimited blocks. Test a redstone idea on your own plot or invite a friend to build alongside you.',
		eyebrow: '101 × 101 plots',
		id: 'creative',
		tip: 'Use /p auto to claim a nearby plot.',
		title: 'Creative',
		wiki: 'creative'
	},
	{
		copy: 'You can play for free with a Java Edition account. Open Multiplayer and add Left4Craft to your server list.',
		eyebrow: 'Minecraft Java Edition',
		id: 'play',
		title: 'Join Left4Craft'
	},
	{
		copy: 'Show us your latest build, find a neighbor for your Survival town or round up a group for Party Games.',
		eyebrow: 'Together since 2013',
		id: 'community',
		link: ['Join Discord', 'https://l4c.link/discord', 'discord'],
		title: 'Meet your neighbors'
	},
	{
		copy: 'Deep in a mine while your friends are in Creative? Our chat plugin keeps you talking across worlds and Discord. We build our own minigames, too.',
		eyebrow: 'Made by Left4Craft',
		id: 'plugins',
		link: ['Explore our code', 'https://github.com/Left4Craft', 'external'],
		title: 'Custom plugins'
	},
	{
		copy: 'Add Left4Craft to your server list. When you arrive, right-click your compass to choose a game.',
		eyebrow: 'Left4Craft • Java Edition',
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
