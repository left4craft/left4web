import { query } from './db';

const TABLES = {
	bans: 'litebans_bans',
	history: 'litebans_history',
	kicks: 'litebans_kicks',
	mutes: 'litebans_mutes',
	warnings: 'litebans_warnings'
};

const TYPES = ['bans', 'mutes', 'warnings', 'kicks'];

const LATEST_NAMES = `SELECT DISTINCT ON (uuid) name, uuid FROM ${TABLES.history} ORDER BY uuid, date DESC`;

const NOT_SILENT = 'silent::int = 0';

const perPage = 15;

export async function getRecords(args = []) {
	const [category = 'bans', target, id] = args;
	if (args.length > 3) return null;

	if (TYPES.includes(category) && target === 'info' && /^\d{1,6}$/.test(id)) {
		return { data: await info(category, Number(id)), type: ['info', category, id] };
	}

	const isHistory = category === 'by' || category === 'for';
	const page = (isHistory ? id : target) ?? '1';
	if (!/^[1-9]\d{0,4}$/.test(page) || Number(page) > 10000) return null;
	if (isHistory && /^(?:[a-z0-9-]{36}|console)$/i.test(target)) {
		return { data: await history(category, target, Number(page) - 1), type: ['history', category] };
	}
	if (TYPES.includes(category) && args.length <= 2) {
		return { data: await list(category, Number(page) - 1), type: ['list', category] };
	}
	return null;
}

function dashify(uuid) {
	if (uuid.length !== 32) return uuid;
	return `${uuid.slice(0, 8)}-${uuid.slice(8, 12)}-${uuid.slice(12, 16)}-${uuid.slice(16, 20)}-${uuid.slice(20)}`;
}

export async function check(nameIn) {
	let name = nameIn;
	let column = 'name';

	if (/^[0-9a-zA-Z-]{32,36}$/.test(name)) {
		column = 'uuid';
		name = dashify(name);
	} else if (!/^[0-9a-zA-Z_]{1,16}$/.test(name)) {
		return {
			message: 'Invalid name or UUID',
			success: false
		};
	}

	const result = await query(`SELECT name, uuid FROM ${TABLES.history} WHERE ${column} = $1 ORDER BY date DESC LIMIT 1`, [name]);

	if (result.rows[0]?.name && result.rows[0]?.uuid) {
		return {
			result: result.rows[0],
			success: true
		};
	}
	return {
		message: 'Username or UUID not found',
		success: false
	};
}

async function list(type, page) {
	const removedCols = type !== 'kicks' ? ', t1.removed_by_name AS removed_by_name, t1.removed_by_uuid AS removed_by_uuid' : '';

	const result = await query(
		`SELECT t1.id AS id, t2.name AS name, t1.uuid AS uuid, t3.name AS banned_by,
			t1.banned_by_uuid AS banned_by_uuid, t1.reason AS reason, t1.time AS time, t1.until AS until
			${removedCols}
		FROM ${TABLES[type]} t1
		JOIN (${LATEST_NAMES}) AS t2 ON (t1.uuid = t2.uuid)
		JOIN (${LATEST_NAMES}) AS t3 ON (t1.banned_by_uuid = t3.uuid)
		WHERE t1.${NOT_SILENT}
		ORDER BY t1.time DESC
		LIMIT $1 OFFSET $2`,
		[perPage, page * perPage]
	);

	const pages = await query(`SELECT COUNT(id) AS count FROM ${TABLES[type]} WHERE ${NOT_SILENT}`);
	const total = Number(pages.rows[0].count);

	return {
		pagination: { page, perPage, total },
		result: result.rows,
		success: true
	};
}

async function history(type, uuid, page) {
	const nameResult = await query(`SELECT name FROM ${TABLES.history} WHERE uuid = $1 ORDER BY date DESC LIMIT 1`, [uuid]);
	if (!nameResult.rows[0]) {
		return {
			message: 'Username or UUID not found',
			success: false
		};
	}
	const name = nameResult.rows[0].name;

	const matchCol = type === 'for' ? 'uuid' : 'banned_by_uuid';

	const counts = TYPES.map((table) => `SELECT count(*) AS n FROM ${TABLES[table]} WHERE ${NOT_SILENT} AND ${matchCol} = $1`);
	const totals = await query(`SELECT sum(n) AS total FROM (${counts.join(' UNION ALL ')}) counts`, [uuid]);
	const total = Number(totals.rows[0].total);

	const part = (table) => {
		const removedCols =
			table !== 'kicks'
				? 't1.removed_by_name AS removed_by_name, t1.removed_by_uuid AS removed_by_uuid'
				: 'NULL AS removed_by_name, NULL AS removed_by_uuid';
		const joinCol = type === 'for' ? 't1.banned_by_uuid' : 't1.uuid';
		const nameCols = type === 'for' ? '$1 AS name, t1.uuid AS uuid, t2.name AS banned_by' : 't2.name AS name, t1.uuid AS uuid, $1 AS banned_by';
		return `(SELECT t1.id AS id, '${table}' AS type, ${nameCols},
			t1.banned_by_uuid AS banned_by_uuid, t1.reason AS reason, t1.time AS time, t1.until AS until,
			${removedCols}
		FROM ${TABLES[table]} t1
		JOIN (${LATEST_NAMES}) AS t2 ON (${joinCol} = t2.uuid)
		WHERE t1.${NOT_SILENT} AND t1.${matchCol} = $2)`;
	};

	const result = await query(`${TYPES.map(part).join(' UNION ')} ORDER BY time DESC LIMIT $3 OFFSET $4`, [name, uuid, perPage, page * perPage]);

	return {
		minecraft: {
			username: name,
			uuid: uuid
		},
		pagination: { page, perPage, total },
		result: result.rows,
		success: true
	};
}

async function info(type, id) {
	const removedCols =
		type !== 'kicks'
			? ', t1.removed_by_name AS removed_by_name, t1.removed_by_uuid AS removed_by_uuid, t1.removed_by_reason AS removed_by_reason'
			: '';

	const result = await query(
		`SELECT t1.id AS id, t2.name AS name, t1.uuid AS uuid, t3.name AS banned_by,
			t1.banned_by_uuid AS banned_by_uuid, t1.reason AS reason, t1.time AS time, t1.until AS until,
			t1.server_origin AS server_origin
			${removedCols}
		FROM ${TABLES[type]} t1
		JOIN (${LATEST_NAMES}) AS t2 ON (t1.uuid = t2.uuid)
		JOIN (${LATEST_NAMES}) AS t3 ON (t1.banned_by_uuid = t3.uuid)
		WHERE t1.id = $1 AND t1.${NOT_SILENT}
		LIMIT 1`,
		[id]
	);

	if (!result.rows[0]) {
		return {
			message: 'Punishment not found',
			success: false
		};
	}
	return {
		result: result.rows[0],
		success: true
	};
}
