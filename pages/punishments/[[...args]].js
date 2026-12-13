import { ButtonLink, Feedback, PageHero, Panel } from '@left4craft/ui';
import { moderation } from '@left4craft/ui/scenes/moderation';
import { records } from '@left4craft/ui/scenes/records';
import { report } from '@left4craft/ui/scenes/report';
import { useEffect, useState } from 'react';
import { SearchBar } from '../../components/ban_search';
import { HistoryTable } from '../../components/history_table';
import { InfoTable, Player, punishmentTypes, RecordTime } from '../../components/info_table';
import { Categories, ListTable } from '../../components/list_table';
import { getRecords } from '../../utils/litebans';

function Heading({ type, minecraft }) {
	const [view, category, id] = type;
	if (view === 'info') return <PageHero scene={report} title={`${punishmentTypes[category]} #${id}`} />;
	if (view === 'history') {
		return (
			<PageHero scene={records} title="Player history">
				{minecraft && <Player name={minecraft.username} uuid={minecraft.uuid} />}
			</PageHero>
		);
	}
	return <PageHero scene={moderation} title="Punishments" />;
}

function BackToRecords({ category }) {
	const [previous, setPrevious] = useState(null);
	useEffect(() => {
		if (!document.referrer) return;
		const { origin, pathname } = new URL(document.referrer);
		if (origin === location.origin && pathname.startsWith('/punishments/') && !pathname.includes('/info/')) setPrevious(pathname);
	}, []);
	return (
		<ButtonLink size="small" href={previous || `/punishments/${category}/1`}>
			{previous ? 'Back to list' : `Back to ${category}`}
		</ButtonLink>
	);
}

export default function Punishments({ data, type = [] }) {
	const [view, category] = type;
	return (
		<>
			<Heading type={type} minecraft={data?.minecraft} />
			{!data?.success ? (
				<Feedback state="error" title={data?.message || 'Couldn’t load moderation records'}>
					<ButtonLink href="/punishments">Back to list</ButtonLink>
				</Feedback>
			) : (
				<Panel className="moderation">
					{view === 'list' && (
						<>
							<SearchBar />
							<Categories current={category} />
							<ListTable data={data} category={category} path={`/punishments/${category}`} />
						</>
					)}
					{view === 'history' && <HistoryTable data={data} scope={category} />}
					{view === 'info' && (
						<>
							<InfoTable record={data.result} category={category} />
							<BackToRecords category={category} />
						</>
					)}
					<small className="moderation-updated">
						Records fetched <RecordTime timestamp={data.timestamp} />
					</small>
				</Panel>
			)}
		</>
	);
}

// Build the first response on the Worker, where Hyperdrive is available.
export function getStaticPaths() {
	return { fallback: 'blocking', paths: [] };
}

export async function getStaticProps({ params }) {
	try {
		const records = await getRecords(params.args);
		if (!records) return { notFound: true };
		records.data.timestamp = Date.now();
		return { props: records, revalidate: 300 };
	} catch (error) {
		console.error('Could not load moderation records', error.message);
		return { props: {}, revalidate: 60 };
	}
}
