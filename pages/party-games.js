import { GameMode, Screenshot } from '../components/game_mode';
import { discord, wiki } from '../utils/links';

export default function PartyGames() {
	return (
		<GameMode id="party" intro="Bring three friends for six Minecraft minigames. You can win the whole match without winning a single round.">
			<section>
				<h2>Thirty seconds to go</h2>
				<p>
					When the fourth player joins the lobby, the countdown begins. Left4Craft picks six different games at random. Watch chat for the rules. You
					have ten seconds to get ready for each round. Arrive late and you can watch until the next one starts.
				</p>
				<p>
					In Spleef, dig a trench in the snow to cut off a friend’s escape. In TNT Run, keep an eye on the sandstone underfoot. When it turns orange,
					it’s about to disappear.
				</p>
				<p>
					Then there’s Hoe Hoe Hoe. Turn any grass block into wool with your hoe. From there, you can only take blocks that share an edge with your
					color. A single line across the field can box someone in.
				</p>
			</section>
			<Screenshot
				name="party-podium"
				alt="Three players on stone podiums among the flowers in the Party Games lobby"
				caption="The Total Points podium in the Party Games lobby."
			/>
			<section>
				<h2>How second place adds up</h2>
				<p>
					First place earns three points, second earns two and third earns one. Finish second three times and you’ve matched someone who won twice.
					Check the standings between games to see who you need to beat in the last round.
				</p>
				<p>
					The podium in the lobby keeps a separate score. Win the whole match and you’ll add three points to your lifetime total. The{' '}
					<a href={`${wiki}/gamemodes/partygames/`}>Party Games guide</a> explains the scoring and how to play each game.
				</p>
				<p>
					One player short? <a href={discord}>Find a fourth on Discord</a>.
				</p>
			</section>
		</GameMode>
	);
}
