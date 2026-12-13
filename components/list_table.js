import { ButtonLink, DataTable, Feedback, Pagination } from '@left4craft/ui';
import { useRouter } from 'next/router';
import { Expiration, Player, punishmentTypes, RecordTime } from './info_table';

export function Categories({ current }) {
	return (
		<nav className="moderation-categories" aria-label="Punishment type">
			{Object.entries(punishmentTypes).map(([category, label]) => (
				<ButtonLink
					key={category}
					size="small"
					href={`/punishments/${category}/1`}
					variant={current === category ? 'primary' : 'secondary'}
					aria-current={current === category ? 'page' : undefined}
				>
					{label}s
				</ButtonLink>
			))}
		</nav>
	);
}

function RecordRow({ record, category, scope }) {
	const kind = category || record.type;
	const label = punishmentTypes[kind];
	return (
		<tr>
			{scope !== 'for' && (
				<td className="record-player">
					<Player name={record.name} uuid={record.uuid} scope="for" />
				</td>
			)}
			{!category && <td className="record-kind">{label}</td>}
			<td className="record-reason">{record.reason || '—'}</td>
			{scope !== 'by' && (
				<td className="record-issuer" data-label="Issued by">
					<Player name={record.banned_by} uuid={record.banned_by_uuid} scope="by" />
				</td>
			)}
			<td className="record-date" data-label="Issued">
				<RecordTime timestamp={record.time} />
			</td>
			{category !== 'kicks' && (
				<td className="record-date" data-label="Expires" data-empty={kind === 'kicks' || undefined}>
					<div>{kind === 'kicks' ? '—' : <Expiration record={record} />}</div>
				</td>
			)}
			<td className="record-details">
				<ButtonLink size="small" href={`/punishments/${kind}/info/${record.id}`} aria-label={`${label} #${record.id} details`}>
					Details
				</ButtonLink>
			</td>
		</tr>
	);
}

export function ListTable({ data, category, path, scope }) {
	const router = useRouter();
	const { page, perPage, total } = data.pagination;
	if (!data.result.length) {
		return (
			<Feedback state="empty" title={category ? `No ${category} found` : 'No punishments found'}>
				{page > 0 && (
					<ButtonLink size="small" href={`${path}/1`}>
						First page
					</ButtonLink>
				)}
			</Feedback>
		);
	}

	return (
		<div className="moderation-records">
			<DataTable caption={category ? `Recent ${category}` : 'Player history'}>
				<thead>
					<tr>
						{scope !== 'for' && <th scope="col">Player</th>}
						{!category && <th scope="col">Type</th>}
						<th scope="col">Reason</th>
						{scope !== 'by' && <th scope="col">Issued by</th>}
						<th scope="col">Issued</th>
						{category !== 'kicks' && <th scope="col">Expires</th>}
						<th scope="col">Record</th>
					</tr>
				</thead>
				<tbody>
					{data.result.map((record) => (
						<RecordRow key={`${category || record.type}-${record.id}`} record={record} category={category} scope={scope} />
					))}
				</tbody>
			</DataTable>
			{total > perPage && (
				<>
					<div className="requires-js">
						<Pagination page={page + 1} pageSize={perPage} total={total} onChange={(next) => router.push(`${path}/${next}`)} />
					</div>
					<nav className="static-only flex flex-wrap gap-2" aria-label="Record pages">
						{page > 0 && <ButtonLink href={`${path}/${page}`}>Previous page</ButtonLink>}
						{(page + 1) * perPage < total && <ButtonLink href={`${path}/${page + 2}`}>Next page</ButtonLink>}
					</nav>
				</>
			)}
		</div>
	);
}
