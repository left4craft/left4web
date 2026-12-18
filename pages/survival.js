import { GameMode, Screenshot } from '../components/game_mode';
import { wiki } from '../utils/links';

export default function Survival() {
	return (
		<GameMode
			id="survival"
			intro="Beyond the lighthouse, there’s room to build. On Left4Craft’s semi-vanilla Survival server, your first claim starts with a chest."
		>
			<section>
				<h2>A home of your own</h2>
				<p>
					Set your first chest on unclaimed ground and watch for the corner markers. The 9&nbsp;×&nbsp;9 square between them is yours, with room for a
					little house and a front step.
				</p>
				<p>
					When you’re ready to move the walls out, type <code>/kit claim</code> for a golden shovel. You can{' '}
					<a href={`${wiki}/claims/`}>expand your claim</a> or invite a friend to build inside it with <code>/trust</code> followed by their name.
				</p>
			</section>
			<Screenshot
				name="survival-map"
				alt="A wall map beside a lantern-lined path between timber houses"
				caption="The waterfront, mapped out in the middle of town."
			/>
			<section>
				<h2>Good neighbors</h2>
				<p>
					If you’re a few stacks of spruce short of finishing a roof, try <code>/mt market</code> before you head out looking for a forest. You can{' '}
					<a href={`${wiki}/economy/`}>buy from other players</a> even when they’re offline.
				</p>
				<p>
					Everyone involved has to agree to a fight. The <a href={`${wiki}/rules/`}>rules against griefing and raiding</a> cover every build, even an
					unclaimed cabin in the middle of nowhere.
				</p>
			</section>
		</GameMode>
	);
}
