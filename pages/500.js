import { ButtonLink } from '@left4craft/ui';
import { PhotoHero } from '../components/photo_hero';

export default function ServerError() {
	return (
		<PhotoHero photo="500" title="We couldn’t load this page">
			<p>Please try again in a few minutes.</p>
			<ButtonLink href="/">Back to Left4Craft</ButtonLink>
		</PhotoHero>
	);
}
