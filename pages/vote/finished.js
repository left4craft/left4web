import { ButtonLink, PageHero } from '@left4craft/ui';
import { festival } from '@left4craft/ui/scenes/festival';

export default function VoteFinished() {
	return (
		<PageHero scene={festival} title="Thanks for voting!">
			<ButtonLink href="/vote">Back to voting sites</ButtonLink>
		</PageHero>
	);
}
