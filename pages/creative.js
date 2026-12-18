import { GameMode, Screenshot } from '../components/game_mode';
import { wiki } from '../utils/links';

export default function Creative() {
	return (
		<GameMode
			id="creative"
			intro="Every Creative plot on Left4Craft starts as a flat 101&nbsp;×&nbsp;101 square. Fly over a few and you’ll find domed towers, giant flowers and floating redstone circuits."
		>
			<section>
				<h2>Pick a spot</h2>
				<p>
					Type <code>/p auto</code> and the server will find a free plot for you. If you’d like to live next door to a friend, stand on an available
					plot beside theirs and type <code>/p claim</code> instead.
				</p>
				<p>
					You get unlimited blocks and free access to a limited set of WorldEdit tools. If you’re planning a house for{' '}
					<a href="/survival">Survival</a>, you can settle on a design here before you chop down a single tree.
				</p>
			</section>
			<Screenshot
				name="creative-flowers"
				alt="Giant block-built flowers rise above a wooden house, a wheat field and a windmill"
				caption="A bee’s view of the windmill."
			/>
			<section>
				<h2>Build with a friend</h2>
				<p>
					For an afternoon of building together, type <code>/p add</code> followed by your friend’s username. They can work on your plot while you’re
					online. Use <code>/p trust</code> if you’d like them to carry on after you log off.
				</p>
				<p>
					Outgrown one plot? If you own the one next door, you can join the two. The <a href={`${wiki}/gamemodes/creative/`}>Creative guide</a> covers
					merging plots and managing who can build on them.
				</p>
			</section>
			<Screenshot
				name="creative-redstone"
				alt="Rows of pistons and redstone repeaters suspended over a Creative plot"
				caption="Build a few blocks off the ground so you can fly underneath to check the wiring."
			/>
		</GameMode>
	);
}
