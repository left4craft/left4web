import { getCloudflareContext } from '@opennextjs/cloudflare';
import { createToken, findPurchases, readEmail } from '../../utils/history.js';
import { siteUrl, supportEmail } from '../../utils/links.js';

const why = 'You asked to see your purchases from the Left4Craft shop.';
const note = 'The link expires in 1 hour. If you didn’t ask for this, ignore this email.';

// Mail goes to the address Stripe has, and only if it bought something.
export async function sendLink(mailer, typed) {
	const { email, orders } = await findPurchases(typed);
	if (!orders.length) return;
	const link = `${siteUrl()}/shop/history?token=${createToken(email)}`;
	await mailer.send({
		from: { email: supportEmail, name: 'Left4Craft' },
		// A bare link with a long code in it looks like phishing to spam filters.
		html: `<p>${why}</p><p><a href="${link}">View your purchases</a></p><p>${note}</p>`,
		subject: 'Your Left4Craft purchases',
		text: `${why}\n\nView your purchases: ${link}\n\n${note}`,
		to: email
	});
}

export default async (req, res) => {
	if (req.method !== 'POST') return res.status(405).end();
	const { ctx, env } = getCloudflareContext();
	const email = readEmail(req.body?.email);
	const allowed =
		email &&
		(await env.HISTORY_IP_LIMIT.limit({ key: req.headers['cf-connecting-ip'] ?? 'local' })).success &&
		(await env.HISTORY_EMAIL_LIMIT.limit({ key: email.toLowerCase() })).success;
	// Runs after the reply, so neither the answer nor its speed shows who has bought.
	if (allowed) ctx.waitUntil(sendLink(env.EMAIL, email).catch((error) => console.error('Could not send a history link', error)));
	return res.redirect(303, '/shop/history?sent=1');
};
