import { ButtonLink } from '@left4craft/ui';
import { PhotoHero } from '../../components/photo_hero';

export default function VoteFinished() {
	return (
		<PhotoHero photo="vote-finished" title="Thanks for voting!">
			<ButtonLink href="/vote">Back to voting sites</ButtonLink>
		</PhotoHero>
	);
}
