import { betterAuth } from 'better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import { magicLink } from 'better-auth/plugins';
import { db } from './db';
import { siteUrl } from './links';
import { sendEmail } from './ses';

// Each instance uses the current Worker's request-scoped database pool.
export function getAuth() {
	return betterAuth({
		baseURL: {
			allowedHosts: ['localhost:*', '127.0.0.1:*', 'left4craft.com', '*.left4craft.com', 'left4craft.org', '*.left4craft.org', '*.workers.dev'],
			fallback: siteUrl()
		},
		database: db(),
		plugins: [
			magicLink({
				sendMagicLink: async ({ email, url }) => {
					await sendEmail({
						html: `<p>Click the link below to sign in to Left4Craft:</p>
								<p><a href="${url}">Sign in</a></p>
								<p>If you did not request this email, you can safely ignore it.</p>`,
						subject: 'Sign in to Left4Craft',
						text: `Sign in to Left4Craft: ${url}\n\nIf you did not request this email, you can safely ignore it.`,
						to: email
					});
				}
			})
		],
		secret: process.env.BETTER_AUTH_SECRET,
		session: {
			cookieCache: {
				enabled: true,
				maxAge: 5 * 60
			}
		},
		socialProviders: {
			discord: {
				clientId: process.env.DISCORD_CLIENT_ID,
				clientSecret: process.env.DISCORD_CLIENT_SECRET
			}
		}
	});
}

export function getServerSession(req) {
	return getAuth().api.getSession({ headers: fromNodeHeaders(req.headers) });
}
