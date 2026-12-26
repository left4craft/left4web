import { ButtonLink } from '@left4craft/ui';
import { PhotoHero } from '../components/photo_hero';

export default function NotFound() {
	return (
		<PhotoHero photo="404" title="Page not found">
			<ButtonLink href="/">Back to Left4Craft</ButtonLink>
		</PhotoHero>
	);
}
