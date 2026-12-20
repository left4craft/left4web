import { GameMode, Screenshot } from '../components/game_mode';
import { wiki } from '../utils/links';

export default function Creative() {
	return (
		<GameMode
			id="creative"
			intro="We’ve got thousands of builds on our Creative server. Some are over ten years old. Everyone gets a 101&nbsp;×&nbsp;101 plot and a selection of free WorldEdit tools."
		>
			<section>
				<h2>Claim a plot</h2>
				<p>
					Type <code>/p auto</code> to get a free plot. If you have a spot in mind, stand on an available plot and type <code>/p claim</code>.
				</p>
				<p>
					You have unlimited blocks here, so you can try out a design before you gather the materials in <a href="/survival">Survival</a>.
				</p>
			</section>
			<Screenshot name="creative-flowers" alt="Giant block-built flowers rise above a wooden house, a wheat field and a windmill" />
			<section>
				<h2>Build with a friend</h2>
				<p>
					Type <code>/p add</code> followed by a friend’s username to let them build on your plot while you’re online. Use <code>/p trust</code> if
					you want them to keep building after you log off.
				</p>
				<p>
					If you own two plots next to each other, you can merge them. The <a href={`${wiki}/gamemodes/creative/`}>Creative guide</a> explains how.
				</p>
			</section>
			<Screenshot name="creative-redstone" alt="Rows of pistons and redstone repeaters suspended over a Creative plot" />
		</GameMode>
	);
}
