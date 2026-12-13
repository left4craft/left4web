import { punishmentTypes } from '../../components/info_table';

export { default, getStaticProps } from '.';

export function getStaticPaths() {
	return {
		fallback: 'blocking',
		paths: Object.keys(punishmentTypes).map((type) => `/punishments/${type}/1`)
	};
}
