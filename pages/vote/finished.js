import { ButtonLink } from '@left4craft/ui';
import { PhotoHero } from '../../components/photo_hero';
import { streakText, useStreak } from '../../components/streak';

export default function VoteFinished() {
	const { player } = useStreak();
	return (
		<PhotoHero photo="vote-finished" title="Thanks for voting!">
			<p aria-live="polite">{player ? `${player.today}/3 today. ${streakText(player.streak)}.` : '3 sites a day builds your streak.'}</p>
			<ButtonLink href="/vote">Back to voting sites</ButtonLink>
		</PhotoHero>
	);
}
