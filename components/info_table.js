import { PlayerIdentity } from '@left4craft/ui';
import { useEffect, useState } from 'react';

export const punishmentTypes = { bans: 'Ban', kicks: 'Kick', mutes: 'Mute', warnings: 'Warning' };

export function Player({ name, uuid, scope }) {
	const consoleUser = uuid?.toUpperCase() === 'CONSOLE';
	const src = consoleUser ? '/images/console.png' : `/api/minecraft/gethead/${uuid}`;
	const player = <PlayerIdentity name={name} src={src} />;
	if (!scope) return player;
	return (
		<a className="moderation-player" href={`/punishments/${scope}/${uuid}`} aria-label={`Punishments ${scope} ${name}`}>
			{player}
		</a>
	);
}

export function RecordTime({ timestamp }) {
	// Render ISR pages in UTC, then switch to the visitor's local time after hydration.
	const [local, setLocal] = useState(false);
	useEffect(() => setLocal(true), []);
	const date = new Date(timestamp);
	const zone = local ? undefined : 'UTC';
	const day = date.toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: zone });
	const time = date.toLocaleTimeString('en-US', { timeStyle: 'medium', timeZone: zone });
	return (
		<time dateTime={date.toISOString()}>
			{day}{' '}
			<span>
				{time}
				{!local && ' UTC'}
			</span>
		</time>
	);
}

export function Expiration({ record }) {
	const removed = record.removed_by_name;
	return (
		<>
			{record.until > 0 ? <RecordTime timestamp={record.until} /> : 'Permanent'}
			{removed && <small>{removed === '#expired' ? 'Expired' : `Removed by ${removed}`}</small>}
		</>
	);
}

export function InfoTable({ record, category }) {
	return (
		<dl className="moderation-detail">
			<div>
				<dt>Player</dt>
				<dd>
					<Player name={record.name} uuid={record.uuid} scope="for" />
				</dd>
			</div>
			<div>
				<dt>Issued by</dt>
				<dd>
					<Player name={record.banned_by} uuid={record.banned_by_uuid} scope="by" />
				</dd>
			</div>
			<div className="moderation-reason">
				<dt>Reason</dt>
				<dd>{record.reason || '—'}</dd>
			</div>
			<div>
				<dt>Issued</dt>
				<dd>
					<RecordTime timestamp={record.time} />
				</dd>
			</div>
			{category !== 'kicks' && (
				<div>
					<dt>Expires</dt>
					<dd>
						<Expiration record={record} />
					</dd>
				</div>
			)}
			<div>
				<dt>Origin server</dt>
				<dd>{record.server_origin || '—'}</dd>
			</div>
		</dl>
	);
}
