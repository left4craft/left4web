// Returns null when no Java account has the name, and throws when Mojang can't say.
export async function findPlayer(name) {
	if (typeof name !== 'string' || !/^\w{1,16}$/.test(name)) return null;
	const response = await fetch(`https://api.mojang.com/users/profiles/minecraft/${name}`);
	if (response.status === 404 || response.status === 204) return null;
	if (!response.ok) throw new Error(`Mojang responded ${response.status}`);
	const player = await response.json();
	return { name: player.name, uuid: player.id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') };
}
