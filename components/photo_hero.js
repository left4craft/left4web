import { PageTitle } from '@left4craft/ui';
import Image from 'next/image';

export function PhotoHero({ photo, title, children }) {
	const src = `/images/banners/${photo}`;
	return (
		<header className="photo-hero">
			<picture>
				<source media="(max-width: 700px)" srcSet={`${src}-small.webp`} />
				<Image className="backdrop" draggable={false} src={`${src}.webp`} width={1920} height={800} alt="" loading="eager" fetchPriority="high" />
			</picture>
			<PageTitle>{title}</PageTitle>
			{children}
		</header>
	);
}
