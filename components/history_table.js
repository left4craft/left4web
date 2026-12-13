import { ButtonLink, SegmentedControl } from '@left4craft/ui';
import { useRouter } from 'next/router';
import { ListTable } from './list_table';

const scopes = [
	{ label: 'Received', value: 'for' },
	{ label: 'Issued', value: 'by' }
];

export function HistoryTable({ data, scope }) {
	const router = useRouter();
	const { uuid } = data.minecraft;
	return (
		<>
			<div className="moderation-tools">
				<div className="requires-js">
					<SegmentedControl
						label="Player history"
						value={scope}
						options={scopes}
						onChange={(next) => router.push(`/punishments/${next}/${uuid}/1`)}
					/>
				</div>
				<nav className="static-only flex flex-wrap gap-2" aria-label="Player history">
					{scopes.map(({ label, value }) => (
						<ButtonLink key={value} href={`/punishments/${value}/${uuid}/1`}>
							{label}
						</ButtonLink>
					))}
				</nav>
				<ButtonLink size="small" href="/punishments">
					Back to list
				</ButtonLink>
			</div>
			<ListTable data={data} scope={scope} path={`/punishments/${scope}/${uuid}`} />
		</>
	);
}
