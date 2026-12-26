import { ButtonLink, SiteFooter, SiteHeader } from '@left4craft/ui';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { discord, wiki } from '../utils/links';
import { PlayLabel } from './join';
import { Legal } from './legal';

function navigation(home) {
	return [
		{ href: home ? '#survival' : '/#survival', label: 'Game modes' },
		{ href: '/vote', label: 'Vote' },
		{ href: '/shop', label: 'Shop' },
		{ href: `${wiki}/`, label: 'Wiki' },
		{ href: discord, label: 'Discord' }
	];
}

function resources(home) {
	return [
		{ href: '/join', label: 'How to join' },
		{ href: home ? '#community' : '/#community', label: 'Community' },
		{ href: `${wiki}/rules/`, label: 'Rules' },
		{ href: '/punishments', label: 'Punishments' },
		{ href: 'https://status.left4craft.com/', label: 'Status' },
		{ href: 'https://github.com/Left4Craft/left4web/', label: 'GitHub' },
		{ href: '/tos', label: 'Terms of service' },
		{ href: '/privacy', label: 'Privacy' }
	];
}

export default function Layout({ children }) {
	const { pathname } = useRouter();
	const shop = pathname.startsWith('/shop');
	const join = pathname === '/' ? '#join' : pathname === '/join' ? '#connect' : '/join';
	return (
		<>
			<a className="skip-link" href="#main">
				Skip to content
			</a>
			<SiteHeader
				href={pathname === '/' ? '#' : '/'}
				brand={
					<>
						<Image draggable={false} src="/images/logo.png" width={39} height={39} alt="" loading="eager" />
						Left4Craft
					</>
				}
				links={navigation(pathname === '/')}
				active={shop ? '/shop' : pathname.startsWith('/vote') ? '/vote' : pathname}
				actions={
					<ButtonLink href={join} variant="primary" size="small">
						<PlayLabel />
					</ButtonLink>
				}
			/>
			<main id="main" className={pathname === '/' ? 'site-home' : 'site-content'}>
				{children}
			</main>
			<SiteFooter links={resources(pathname === '/')}>
				<Legal />
			</SiteFooter>
		</>
	);
}
