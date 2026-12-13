import { ButtonLink, PageHero } from '@left4craft/ui';
import { unknown } from '@left4craft/ui/scenes/unknown';

export default function NotFound() {
	return (
		<PageHero scene={unknown} title="Page not found">
			<ButtonLink href="/">Back to Left4Craft</ButtonLink>
		</PageHero>
	);
}
