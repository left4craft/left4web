export const serverAddress = 'mc.community';
export const discord = 'https://l4c.link/discord';
export const wiki = 'https://wiki.left4craft.org';
export const origin = 'https://www.left4craft.org';

export function siteUrl() {
	return process.env.SITE_URL || (process.env.NODE_ENV === 'production' ? origin : 'http://localhost:3000');
}
