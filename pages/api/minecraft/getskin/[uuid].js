export default async (req, res) => {
	const { uuid } = req.query;

	try {
		const response = await fetch(`https://mc-heads.net/body/${uuid}/right/`);
		const b64 = Buffer.from(await response.arrayBuffer()).toString('base64');
		res.setHeader('Cache-Control', 'max-age=86400, public');
		res.send(`data:image/png;base64, ${b64}`);
	} catch {
		res.status(500).send('Error fetching skin');
	}
};
