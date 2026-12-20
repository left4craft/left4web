import Image from 'next/image';
import { GameMode, Screenshot } from '../components/game_mode';
import { wiki } from '../utils/links';

export default function Survival() {
	return (
		<GameMode
			id="survival"
			intro="Survival is the main game on Left4Craft. We’ve kept it close to vanilla, with a few additions like land claims, homes and a player economy."
		>
			<section>
				<h2>Land claims</h2>
				<p>Place your first chest on unclaimed ground. The corner markers show the 9&nbsp;×&nbsp;9 area you’ve claimed.</p>
				<p>
					Type <code>/kit claim</code> for a golden shovel. You can <a href={`${wiki}/claims/`}>expand your claim</a> or invite a friend to build
					inside it with <code>/trust</code> followed by their name.
				</p>
			</section>
			<Screenshot name="survival-map" alt="A wall map beside a lantern-lined path between timber houses" />
			<section>
				<h2>Trading</h2>
				<p>
					The <a href={`${wiki}/economy/`}>player market</a> lets you buy and sell items even when the seller is offline. Type <code>/mt market</code>{' '}
					to see what’s for sale. For a direct trade, both players can check the offer before they accept.
				</p>
			</section>
			<section>
				<h2>Griefing and PvP</h2>
				<p>
					Our <a href={`${wiki}/rules/`}>rules</a> protect unclaimed builds too. If someone griefs your base, staff can undo their changes. Raiding is
					against the rules and everyone has to agree before a PvP fight.
				</p>
			</section>
			<figure id="avalon">
				<Image
					draggable={false}
					src="/images/avalon-sunset.webp"
					alt="Avalon in an earlier Survival world, looking across the rooftops toward the town wall at sunset"
					width={2560}
					height={1372}
				/>
			</figure>
			<section>
				<h2>World downloads</h2>
				<p>
					We reset Survival for some Minecraft updates. We make old maps available to download so you can keep playing your world in singleplayer. Our{' '}
					<a href={`${wiki}/old-worlds/`}>old worlds page</a> also explains how to download just the part of the map you built in.
				</p>
			</section>
		</GameMode>
	);
}
