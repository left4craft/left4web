import { getCloudflareContext } from '@opennextjs/cloudflare';
import pg from 'pg';

// LiteBans timestamps are bigint milliseconds.
pg.types.setTypeParser(20, Number);

// Workers cannot reuse sockets across requests. Hyperdrive pools upstream.
const pools = new WeakMap();
let localPool;

function createPool(connectionString) {
	if (!connectionString) throw new Error('No HYPERDRIVE binding or DATABASE_URL set');
	return new pg.Pool({ connectionString, connectionTimeoutMillis: 10000, max: 5 });
}

export function db() {
	let context;
	try {
		context = getCloudflareContext();
	} catch {
		// Next builds and local Node servers run outside a Worker.
	}
	if (!context?.ctx) {
		localPool ??= createPool(process.env.DATABASE_URL);
		return localPool;
	}
	const { ctx, env } = context;
	if (!pools.has(ctx)) pools.set(ctx, createPool(env.HYPERDRIVE?.connectionString || process.env.DATABASE_URL));
	return pools.get(ctx);
}

export const query = (text, params) => db().query(text, params);
