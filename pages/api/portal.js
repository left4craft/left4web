// Stripe's customer portal login page. It emails the buyer a link of its own.
export default (_req, res) => {
	if (!process.env.STRIPE_PORTAL_URL) throw new Error('STRIPE_PORTAL_URL is not set');
	res.redirect(process.env.STRIPE_PORTAL_URL);
};
