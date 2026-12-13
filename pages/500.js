import { ButtonLink, PageHero } from '@left4craft/ui';
import { offline } from '@left4craft/ui/scenes/offline';

export default function ServerError() {
	return (
		<PageHero scene={offline} title="We couldn’t load this page">
			<p>Please try again in a few minutes.</p>
			<ButtonLink href="/">Back to Left4Craft</ButtonLink>
		</PageHero>
	);
}
