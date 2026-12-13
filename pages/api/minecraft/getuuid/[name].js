export default async (req, res) => {
	const { name } = req.query;

	if (!/^[0-9a-zA-Z_]{1,16}$/.test(name)) {
		return res.send({ success: false });
	}

	try {
		const response = await fetch(`https://api.mojang.com/users/profiles/minecraft/${name}`);
		if (!response.ok) return res.send({ success: false });
		const data = await response.json();
		if (!data?.id || !data.name) return res.send({ success: false });
		data.success = true;
		res.setHeader('Cache-Control', 'max-age=3600, public');
		res.send(data);
	} catch {
		return res.send({ success: false });
	}
};
