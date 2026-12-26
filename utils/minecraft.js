// Mojang blocks requests from Cloudflare Workers, so names are looked up through PlayerDB.
// Returns null when no Java account has the name, and throws when PlayerDB can't say.
export async function findPlayer(name) {
	if (typeof name !== 'string' || !/^\w{1,16}$/.test(name)) return null;
	const response = await fetch(`https://playerdb.co/api/player/minecraft/${name}`);
	const { code, data } = await response.json();
	if (code === 'minecraft.invalid_username') return null;
	if (code !== 'player.found') throw new Error(`PlayerDB responded ${response.status} ${code}`);
	return { name: data.player.username, uuid: data.player.id };
}
