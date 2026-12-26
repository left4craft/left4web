export const serverAddress = 'mc.left4craft.com';
export const discord = 'https://l4c.link/discord';
export const wiki = 'https://wiki.left4craft.com';
export const supportEmail = 'support@left4craft.com';
export const origin = 'https://www.left4craft.com';

export function siteUrl() {
	return process.env.SITE_URL || (process.env.NODE_ENV === 'production' ? origin : 'http://localhost:3000');
}
