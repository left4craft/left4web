import { ElapsedTime } from '@left4craft/ui';

const founded = 1385532000000;

export function OnlineTime() {
	return (
		<small className="catalog-time">
			Online since November 2013 <ElapsedTime since={founded} />
		</small>
	);
}
