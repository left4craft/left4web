import { ElapsedTime } from '@left4craft/ui';

// November 27, 2013
const founded = 1385532000000;

export function OnlineTime() {
	return (
		<h2 className="shop-time">
			<span>Online since November 2013</span>
			<ElapsedTime since={founded} />
		</h2>
	);
}
